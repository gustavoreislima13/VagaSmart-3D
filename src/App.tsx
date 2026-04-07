import React, { useState, useEffect } from "react";
import { ToggleMode } from "./components/ui/ToggleMode";
import { LesseeView } from "./components/ui/LesseeView";
import { Dashboard } from "./components/ui/Dashboard";
import { Login } from "./components/ui/Login";
import { ParkingSpace, Reservation, User, Notification } from "./types";
import { UserCircle, LogOut, Bell } from "lucide-react";
import { auth, db } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
  query,
  where,
  getDoc,
  or
} from "firebase/firestore";
import { handleFirestoreError, OperationType } from "./lib/firebase-utils";
import { AnimatePresence, motion } from "framer-motion";

export default function App() {
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [mode, setMode] = useState<"lessee" | "lessor">("lessee");
  const [spaces, setSpaces] = useState<ParkingSpace[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDocRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            setCurrentUser({ id: user.uid, ...userDoc.data() } as User);
          } else {
            setCurrentUser(null);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        setCurrentUser(null);
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthReady || !currentUser) return;

    // Listen to all spaces
    const spacesUnsub = onSnapshot(
      collection(db, "spaces"),
      (snapshot) => {
        const loadedSpaces = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as ParkingSpace,
        );
        // Update 'mine' status based on current user
        const mappedSpaces = loadedSpaces.map((s) => ({
          ...s,
          status: s.ownerUid === currentUser.id ? "mine" : s.status,
        }));
        setSpaces(mappedSpaces);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, "spaces");
      },
    );

    // Listen to reservations where user is lessee or lessor
    const resQuery = query(
      collection(db, "reservations"),
      or(
        where("lesseeUid", "==", currentUser.id),
        where("lessorUid", "==", currentUser.id)
      )
    );

    const resUnsub = onSnapshot(
      resQuery,
      (snapshot) => {
        const loadedRes = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as Reservation,
        );
        setReservations(loadedRes);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, "reservations");
      },
    );

    // Listen to notifications
    const notifQuery = query(
      collection(db, "notifications"),
      where("userId", "==", currentUser.id)
    );

    const notifUnsub = onSnapshot(
      notifQuery,
      (snapshot) => {
        const loadedNotifs = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as Notification,
        );
        // Sort by createdAt descending
        loadedNotifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setNotifications(loadedNotifs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, "notifications");
      }
    );

    return () => {
      spacesUnsub();
      resUnsub();
      notifUnsub();
    };
  }, [isAuthReady, currentUser]);

  const createNotification = async (userId: string, title: string, message: string) => {
    const newId = `n${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const notification: Notification = {
      id: newId,
      userId,
      title,
      message,
      read: false,
      createdAt: new Date().toISOString()
    };
    try {
      await setDoc(doc(db, "notifications", newId), notification);
    } catch (error) {
      console.error("Failed to create notification", error);
    }
  };

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      await updateDoc(doc(db, "notifications", notificationId), { read: true });
    } catch (error) {
      console.error("Failed to mark notification as read", error);
    }
  };

  const handleBookSpace = async (
    spaceId: string,
    startTime: string,
    endTime: string,
    price: number,
    carPlate: string
  ) => {
    if (!currentUser) return;
    const space = spaces.find((s) => s.id === spaceId);
    if (!space) return;

    const newId = `r${Date.now()}`;
    const newReservation: Reservation = {
      id: newId,
      spaceId,
      lesseeUid: currentUser.id,
      lesseeApartment: currentUser.apartment,
      lessorUid: space.ownerUid,
      carPlate,
      startTime,
      endTime,
      totalPrice: price,
      status: "active",
      createdAt: new Date().toISOString(),
    };

    try {
      // Create reservation
      await setDoc(doc(db, "reservations", newId), newReservation);
      // Update space status
      await updateDoc(doc(db, "spaces", spaceId), { status: "occupied" });

      // Notify Lessee
      await createNotification(
        currentUser.id,
        "Reserva Confirmada",
        `Sua reserva para a vaga ${space.number} foi confirmada. Placa: ${carPlate}.`
      );

      // Notify Lessor
      if (currentUser.id !== space.ownerUid) {
        await createNotification(
          space.ownerUid,
          "Nova Reserva",
          `Sua vaga ${space.number} foi reservada por ${currentUser.name} (Apto ${currentUser.apartment}). Placa: ${carPlate}.`
        );
      }
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.CREATE,
        `reservations/${newId}`,
      );
    }
  };

  const handleCancelReservation = async (reservationId: string) => {
    const res = reservations.find((r) => r.id === reservationId);
    if (!res) return;
    const space = spaces.find((s) => s.id === res.spaceId);

    const now = new Date();
    const start = new Date(res.startTime);
    const hoursUntilStart =
      (start.getTime() - now.getTime()) / (1000 * 60 * 60);

    let penalty = 0;
    if (hoursUntilStart < 24 && hoursUntilStart > 0) {
      penalty = res.totalPrice * 0.2;
    }

    try {
      await updateDoc(doc(db, "reservations", reservationId), {
        status: "cancelled",
        penalty,
      });
      await updateDoc(doc(db, "spaces", res.spaceId), {
        status: "available",
      });

      // Notify Lessee
      await createNotification(
        res.lesseeUid,
        "Reserva Cancelada",
        `Sua reserva para a vaga ${space?.number || res.spaceId} foi cancelada.`
      );

      // Notify Lessor
      if (res.lesseeUid !== res.lessorUid) {
        await createNotification(
          res.lessorUid,
          "Reserva Cancelada",
          `A reserva da sua vaga ${space?.number || res.spaceId} foi cancelada.`
        );
      }
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.UPDATE,
        `reservations/${reservationId}`,
      );
    }
  };

  const handleAddSpace = async (spaceData: Partial<ParkingSpace>) => {
    if (!currentUser) return;
    const newId = `s${Date.now()}`;
    const xPos = -4 + (spaces.length % 5) * 2;
    const zPos = spaces.length >= 5 ? 2 : -2;

    const newSpace: ParkingSpace = {
      id: newId,
      number: spaceData.number || "000",
      floor: spaceData.floor || "-1",
      block: spaceData.block || currentUser.block,
      owner: spaceData.owner || currentUser.apartment,
      ownerName: spaceData.ownerName || currentUser.name,
      ownerUid: currentUser.id,
      status: "available", // When created, it's available for others (mine for the owner)
      pricePerHour: spaceData.pricePerHour || 5,
      pricePerDay: spaceData.pricePerDay || 30,
      pricePerMonth: spaceData.pricePerMonth || 250,
      position: [xPos, 0, zPos],
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, "spaces", newId), newSpace);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `spaces/${newId}`);
    }
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Carregando...
      </div>
    );
  }

  if (!currentUser) {
    return <Login />;
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-inner">
              <span className="text-white font-bold text-xl">V</span>
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-green-500">
              VagaSmart 3D
            </span>
          </div>

          <div className="hidden md:block">
            <ToggleMode mode={mode} onChange={setMode} />
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors relative"
              >
                <Bell className="text-gray-600" size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowNotifications(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden"
                    >
                      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <h3 className="font-semibold text-gray-800">Notificações</h3>
                        {unreadCount > 0 && (
                          <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-1 rounded-full">
                            {unreadCount} novas
                          </span>
                        )}
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-gray-500 text-sm">
                            Nenhuma notificação no momento.
                          </div>
                        ) : (
                          <div className="divide-y divide-gray-50">
                            {notifications.map((notif) => (
                              <div 
                                key={notif.id} 
                                className={`p-4 transition-colors cursor-pointer ${notif.read ? 'bg-white' : 'bg-blue-50/50'}`}
                                onClick={() => !notif.read && markNotificationAsRead(notif.id)}
                              >
                                <div className="flex justify-between items-start mb-1">
                                  <h4 className={`text-sm font-medium ${notif.read ? 'text-gray-700' : 'text-blue-800'}`}>
                                    {notif.title}
                                  </h4>
                                  {!notif.read && (
                                    <span className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></span>
                                  )}
                                </div>
                                <p className="text-xs text-gray-600 leading-relaxed">
                                  {notif.message}
                                </p>
                                <span className="text-[10px] text-gray-400 mt-2 block">
                                  {new Date(notif.createdAt).toLocaleDateString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold text-gray-800">
                {currentUser.name}
              </span>
              <span className="text-xs text-gray-500">
                {currentUser.block} • {currentUser.apartment}
              </span>
            </div>
            <button
              onClick={() => signOut(auth)}
              className="w-10 h-10 bg-gray-100 hover:bg-red-50 rounded-full flex items-center justify-center border border-gray-200 transition-colors group"
            >
              <LogOut
                className="text-gray-500 group-hover:text-red-500"
                size={20}
              />
            </button>
          </div>
        </div>
        {/* Mobile Toggle */}
        <div className="md:hidden px-4 pb-4">
          <ToggleMode mode={mode} onChange={setMode} />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {mode === "lessee" ? (
          <LesseeView
            spaces={spaces}
            reservations={reservations}
            onBookSpace={handleBookSpace}
            onCancelReservation={handleCancelReservation}
          />
        ) : (
          <Dashboard
            spaces={spaces}
            onAddSpace={handleAddSpace}
            currentUser={currentUser}
          />
        )}
      </main>
    </div>
  );
}
