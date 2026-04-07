import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, Calendar, CreditCard, Copy, CheckCircle2, QrCode, Car } from "lucide-react";
import { ParkingSpace } from "../../types";
import { formatCurrency } from "../../lib/utils";
import {
  differenceInMinutes,
  differenceInHours,
  differenceInDays,
  differenceInMonths,
} from "date-fns";

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  space: ParkingSpace | null;
  onConfirm: (startTime: string, endTime: string, price: number, carPlate: string) => void;
}

export function ReservationModal({
  isOpen,
  onClose,
  space,
  onConfirm,
}: ReservationModalProps) {
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [carPlate, setCarPlate] = useState("");
  const [totalPrice, setTotalPrice] = useState(0);
  const [step, setStep] = useState<"details" | "payment">("details");
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  const PIX_KEY = "cc67fed7-c665-4bb9-aeb5-f7a2dc7ac84e";

  // Set default times when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep("details");
      setIsProcessing(false);
      setCopied(false);
      setCarPlate("");

      const now = new Date();
      // Round to next hour
      now.setHours(now.getHours() + 1, 0, 0, 0);

      const end = new Date(now);
      end.setHours(end.getHours() + 2); // Default 2 hours

      // Format for datetime-local input (YYYY-MM-DDThh:mm)
      const formatForInput = (d: Date) => {
        const offset = d.getTimezoneOffset() * 60000;
        const localISOTime = new Date(d.getTime() - offset)
          .toISOString()
          .slice(0, 16);
        return localISOTime;
      };

      setStartTime(formatForInput(now));
      setEndTime(formatForInput(end));
    }
  }, [isOpen]);

  // Calculate price dynamically
  useEffect(() => {
    if (!space || !startTime || !endTime) return;

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (end <= start) {
      setTotalPrice(0);
      return;
    }

    const minutes = differenceInMinutes(end, start);
    const hours = differenceInHours(end, start);
    const days = differenceInDays(end, start);
    const months = differenceInMonths(end, start);

    let calculatedPrice = 0;

    if (months >= 1) {
      calculatedPrice = months * space.pricePerMonth;
      // Add remaining days
      const remainingDays = days - months * 30; // rough estimate
      if (remainingDays > 0)
        calculatedPrice += remainingDays * space.pricePerDay;
    } else if (days >= 1) {
      calculatedPrice = days * space.pricePerDay;
      const remainingHours = hours - days * 24;
      if (remainingHours > 0)
        calculatedPrice += remainingHours * space.pricePerHour;
    } else if (hours >= 1) {
      calculatedPrice = hours * space.pricePerHour;
      const remainingMinutes = minutes - hours * 60;
      // If there's a price per minute, use it, otherwise charge a fraction of the hour
      if (space.pricePerMinute) {
        calculatedPrice += remainingMinutes * space.pricePerMinute;
      } else {
        calculatedPrice += (remainingMinutes / 60) * space.pricePerHour;
      }
    } else {
      // Less than an hour
      if (space.pricePerMinute) {
        calculatedPrice = minutes * space.pricePerMinute;
      } else {
        // Minimum charge is 1 hour if no minute price is set
        calculatedPrice = space.pricePerHour;
      }
    }

    setTotalPrice(Math.max(0, calculatedPrice));
  }, [startTime, endTime, space]);

  if (!space) return null;

  const handleConfirm = async () => {
    setIsProcessing(true);
    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 1500));

    onConfirm(
      new Date(startTime).toISOString(),
      new Date(endTime).toISOString(),
      totalPrice,
      carPlate
    );
    setIsProcessing(false);
    onClose();
  };

  const handleNextStep = () => {
    setStep("payment");
  };

  const copyPixKey = () => {
    navigator.clipboard.writeText(PIX_KEY);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800">
                {step === "details"
                  ? `Reservar Vaga ${space.number}`
                  : "Pagamento via PIX"}
              </h2>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {step === "details" ? (
              <>
                <div className="p-6 space-y-6">
                  {/* Pricing Info */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="text-xs text-blue-600 font-medium uppercase tracking-wider mb-1">
                        Hora
                      </div>
                      <div className="font-semibold text-gray-800">
                        {formatCurrency(space.pricePerHour)}
                      </div>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="text-xs text-blue-600 font-medium uppercase tracking-wider mb-1">
                        Dia
                      </div>
                      <div className="font-semibold text-gray-800">
                        {formatCurrency(space.pricePerDay)}
                      </div>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="text-xs text-blue-600 font-medium uppercase tracking-wider mb-1">
                        Mês
                      </div>
                      <div className="font-semibold text-gray-800">
                        {formatCurrency(space.pricePerMonth)}
                      </div>
                    </div>
                  </div>

                  {/* Time Selection */}
                  <div className="space-y-4">
                    <div>
                      <label className="flex items-center text-sm font-medium text-gray-700 mb-1.5">
                        <Car size={16} className="mr-2 text-gray-400" />
                        Placa do Carro
                      </label>
                      <input
                        type="text"
                        value={carPlate}
                        onChange={(e) => setCarPlate(e.target.value.toUpperCase())}
                        placeholder="ABC-1234"
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="flex items-center text-sm font-medium text-gray-700 mb-1.5">
                        <Clock size={16} className="mr-2 text-gray-400" />
                        Início da Reserva
                      </label>
                      <input
                        type="datetime-local"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="flex items-center text-sm font-medium text-gray-700 mb-1.5">
                        <Calendar size={16} className="mr-2 text-gray-400" />
                        Fim da Reserva
                      </label>
                      <input
                        type="datetime-local"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Total Price */}
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between">
                    <div className="flex items-center text-gray-600">
                      <CreditCard size={20} className="mr-2" />
                      <span className="font-medium">Total Estimado</span>
                    </div>
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(totalPrice)}
                    </div>
                  </div>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex flex-col gap-3">
                  <div className="text-xs text-gray-500 text-center mb-2">
                    <span className="font-semibold text-gray-700">
                      Pagamento Adiantado:
                    </span>{" "}
                    O valor será cobrado agora para garantir a reserva.
                    Cancelamentos com menos de 24h de antecedência têm multa de
                    20%.
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={onClose}
                      className="flex-1 px-4 py-2.5 text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleNextStep}
                      disabled={totalPrice <= 0 || !carPlate.trim()}
                      className="flex-1 px-4 py-2.5 text-white bg-blue-600 rounded-xl hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Ir para Pagamento
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="p-6 space-y-6">
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-center">
                    <div className="text-sm text-blue-600 font-medium mb-1">
                      Total a Pagar
                    </div>
                    <div className="text-3xl font-bold text-blue-800">
                      {formatCurrency(totalPrice)}
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center space-y-4">
                    <div className="w-48 h-48 bg-gray-100 rounded-2xl flex items-center justify-center border-2 border-dashed border-gray-300">
                      <QrCode size={64} className="text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-500 text-center px-4">
                      Escaneie o QR Code ou copie a chave PIX abaixo para realizar o pagamento no seu banco.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Chave PIX (Aleatória)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={PIX_KEY}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-600 outline-none font-mono text-sm"
                      />
                      <button
                        onClick={copyPixKey}
                        className="p-2.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-colors flex-shrink-0"
                        title="Copiar chave PIX"
                      >
                        {copied ? <CheckCircle2 size={20} /> : <Copy size={20} />}
                      </button>
                    </div>
                    {copied && (
                      <p className="text-xs text-green-600 font-medium mt-1">
                        Chave copiada com sucesso!
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex gap-3">
                  <button
                    onClick={() => setStep("details")}
                    disabled={isProcessing}
                    className="flex-1 px-4 py-2.5 text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 font-medium transition-colors disabled:opacity-50"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={handleConfirm}
                    disabled={isProcessing}
                    className="flex-1 px-4 py-2.5 text-white bg-green-600 rounded-xl hover:bg-green-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {isProcessing ? (
                      <span className="animate-pulse">Confirmando...</span>
                    ) : (
                      "Já realizei o pagamento"
                    )}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
