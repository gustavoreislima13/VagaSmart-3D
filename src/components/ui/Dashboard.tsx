import React, { useState } from "react";
import { ParkingSpace, User } from "../../types";
import { Plus, TrendingUp, CarFront, Edit2, Trash2 } from "lucide-react";
import { formatCurrency } from "../../lib/utils";
import { ListSpaceModal } from "./ListSpaceModal";

interface DashboardProps {
  spaces: ParkingSpace[];
  onAddSpace: (space: Partial<ParkingSpace>) => void;
  currentUser: User;
}

export function Dashboard({ spaces, onAddSpace, currentUser }: DashboardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const mySpaces = spaces.filter((s) => s.status === "mine");

  // Mock earnings
  const monthlyEarnings = mySpaces.length * 150; // just a mock calculation

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
          <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mr-4">
            <TrendingUp className="text-green-600" size={28} />
          </div>
          <div>
            <div className="text-sm text-gray-500 font-medium">
              Ganhos este mês
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {formatCurrency(monthlyEarnings)}
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
          <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mr-4">
            <CarFront className="text-blue-600" size={28} />
          </div>
          <div>
            <div className="text-sm text-gray-500 font-medium">
              Minhas Vagas
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {mySpaces.length}
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-green-600 hover:bg-green-700 text-white p-6 rounded-2xl shadow-sm transition-colors flex flex-col items-center justify-center group"
        >
          <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Plus size={24} />
          </div>
          <span className="font-semibold">Anunciar Nova Vaga</span>
        </button>
      </div>

      {/* My Spaces List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800">
            Vagas Cadastradas
          </h2>
        </div>

        {mySpaces.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <CarFront size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">
              Você ainda não tem vagas anunciadas.
            </p>
            <p className="text-sm mt-1">
              Clique em "Anunciar Nova Vaga" para começar a ganhar.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {mySpaces.map((space) => (
              <div
                key={space.id}
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-blue-50 rounded-xl flex flex-col items-center justify-center border border-blue-100">
                    <span className="text-xs text-blue-500 font-bold uppercase">
                      {space.floor}
                    </span>
                    <span className="text-xl font-black text-blue-700">
                      {space.number}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-800">
                        Vaga {space.number}
                      </span>
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                        Ativa
                      </span>
                    </div>
                    <div className="text-sm text-gray-500 flex gap-3">
                      <span>{formatCurrency(space.pricePerHour)}/h</span>
                      <span>{formatCurrency(space.pricePerDay)}/dia</span>
                      <span>{formatCurrency(space.pricePerMonth)}/mês</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit2 size={18} />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ListSpaceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={onAddSpace}
        currentUser={currentUser}
      />
    </div>
  );
}
