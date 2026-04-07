import React, { useState } from "react";
import { ParkingMap3D } from "../3d/ParkingMap3D";
import { ParkingSpace, Reservation } from "../../types";
import { ReservationModal } from "./ReservationModal";
import { Search, MapPin, Clock, AlertTriangle, X } from "lucide-react";
import { formatCurrency } from "../../lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";

interface LesseeViewProps {
  spaces: ParkingSpace[];
  reservations: Reservation[];
  onBookSpace: (
    spaceId: string,
    startTime: string,
    endTime: string,
    price: number,
    carPlate: string
  ) => void;
  onCancelReservation: (reservationId: string) => void;
}

export function LesseeView({
  spaces,
  reservations,
  onBookSpace,
  onCancelReservation,
}: LesseeViewProps) {
  const [selectedSpace, setSelectedSpace] = useState<ParkingSpace | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFloor, setSelectedFloor] = useState<string>("-1");
  const [cancelingRes, setCancelingRes] = useState<Reservation | null>(null);

  const handleSpaceClick = (space: ParkingSpace) => {
    setSelectedSpace(space);
    setIsModalOpen(true);
  };

  const handleConfirmReservation = (
    startTime: string,
    endTime: string,
    price: number,
    carPlate: string
  ) => {
    if (selectedSpace) {
      onBookSpace(selectedSpace.id, startTime, endTime, price, carPlate);
    }
  };

  const handleConfirmCancel = () => {
    if (cancelingRes) {
      onCancelReservation(cancelingRes.id);
      setCancelingRes(null);
    }
  };

  const filteredSpaces = spaces.filter((s) => s.floor === selectedFloor);
  const activeReservations = reservations.filter((r) => r.status === "active");

  return (
    <div className="space-y-8">
      {/* Search Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
          <Search className="mr-2 text-blue-500" size={24} />
          Encontrar Vaga
        </h2>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <MapPin
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Localização (ex: Térreo, Subsolo 1)"
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="flex-1 relative">
            <Clock
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Quando? (ex: Hoje à noite)"
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <button className="bg-blue-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors">
            Buscar
          </button>
        </div>
      </div>

      {/* 3D Map Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Mapa Interativo
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Selecione uma vaga verde para reservar
            </p>
          </div>

          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
            {["-1", "-2", "-3", "-4"].map((floor) => (
              <button
                key={floor}
                onClick={() => setSelectedFloor(floor)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  selectedFloor === floor
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Subsolo {floor.replace("-", "")}
              </button>
            ))}
          </div>

          <div className="flex gap-4 text-sm font-medium">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
              Disponível
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
              Ocupada
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>Sua
              Vaga
            </div>
          </div>
        </div>

        <ParkingMap3D spaces={filteredSpaces} onSpaceClick={handleSpaceClick} />
      </div>

      {/* Active Reservations */}
      {activeReservations.length > 0 && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Minhas Reservas Ativas
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeReservations.map((res) => {
              const space = spaces.find((s) => s.id === res.spaceId);
              return (
                <div
                  key={res.id}
                  className="border border-gray-200 rounded-xl p-4 hover:border-blue-300 transition-colors flex flex-col"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="text-sm text-gray-500 font-medium">
                        Vaga {space?.number}
                      </div>
                      <div className="text-xs text-gray-400">
                        {space?.block} • Subsolo {space?.floor.replace("-", "")}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                      Ativa
                    </span>
                  </div>
                  <div className="space-y-2 text-sm text-gray-600 flex-1">
                    <div className="flex justify-between">
                      <span>Placa:</span>
                      <span className="font-medium text-gray-800">
                        {res.carPlate}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Início:</span>
                      <span className="font-medium text-gray-800">
                        {format(new Date(res.startTime), "dd/MM 'às' HH:mm", {
                          locale: ptBR,
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fim:</span>
                      <span className="font-medium text-gray-800">
                        {format(new Date(res.endTime), "dd/MM 'às' HH:mm", {
                          locale: ptBR,
                        })}
                      </span>
                    </div>
                    <div className="pt-2 mt-2 border-t border-gray-100 flex justify-between items-center">
                      <span>Total Pago:</span>
                      <span className="font-bold text-blue-600">
                        {formatCurrency(res.totalPrice)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setCancelingRes(res)}
                    className="mt-4 w-full py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    Cancelar Reserva
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <AnimatePresence>
        {cancelingRes && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden p-6"
            >
              <div className="flex items-center gap-3 text-red-600 mb-4">
                <AlertTriangle size={24} />
                <h3 className="text-lg font-semibold">Cancelar Reserva</h3>
              </div>

              <p className="text-gray-600 text-sm mb-4">
                Tem certeza que deseja cancelar esta reserva?
              </p>

              {(() => {
                const hoursUntilStart =
                  (new Date(cancelingRes.startTime).getTime() -
                    new Date().getTime()) /
                  (1000 * 60 * 60);
                if (hoursUntilStart < 24 && hoursUntilStart > 0) {
                  return (
                    <div className="bg-red-50 p-3 rounded-lg border border-red-100 mb-4">
                      <p className="text-sm text-red-800 font-medium">
                        Atenção: Cancelamento com menos de 24h de antecedência.
                      </p>
                      <p className="text-xs text-red-600 mt-1">
                        Será cobrada uma multa de 20% (
                        {formatCurrency(cancelingRes.totalPrice * 0.2)}).
                      </p>
                    </div>
                  );
                }
                return (
                  <div className="bg-green-50 p-3 rounded-lg border border-green-100 mb-4">
                    <p className="text-sm text-green-800 font-medium">
                      Cancelamento gratuito.
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      O valor total será reembolsado.
                    </p>
                  </div>
                );
              })()}

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setCancelingRes(null)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
                >
                  Voltar
                </button>
                <button
                  onClick={handleConfirmCancel}
                  className="flex-1 px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded-xl font-medium transition-colors"
                >
                  Confirmar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ReservationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        space={selectedSpace}
        onConfirm={handleConfirmReservation}
      />
    </div>
  );
}
