import React from "react";
import { motion } from "framer-motion";
import { Car, Key } from "lucide-react";

interface ToggleModeProps {
  mode: "lessee" | "lessor";
  onChange: (mode: "lessee" | "lessor") => void;
}

export function ToggleMode({ mode, onChange }: ToggleModeProps) {
  return (
    <div className="bg-gray-100 p-1 rounded-xl flex relative w-64 mx-auto md:mx-0">
      <motion.div
        className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-lg shadow-sm"
        animate={{
          left: mode === "lessee" ? "4px" : "calc(50% + 2px)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />

      <button
        onClick={() => onChange("lessee")}
        className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium relative z-10 transition-colors ${
          mode === "lessee"
            ? "text-blue-600"
            : "text-gray-500 hover:text-gray-700"
        }`}
      >
        <Car size={16} />
        Alugar Vaga
      </button>

      <button
        onClick={() => onChange("lessor")}
        className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium relative z-10 transition-colors ${
          mode === "lessor"
            ? "text-green-600"
            : "text-gray-500 hover:text-gray-700"
        }`}
      >
        <Key size={16} />
        Anunciar
      </button>
    </div>
  );
}
