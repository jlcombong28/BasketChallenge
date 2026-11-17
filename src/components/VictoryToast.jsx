import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, PartyPopper } from "lucide-react";

export default function VictoryToast({ show }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="fixed left-1/2 top-4 z-50 -translate-x-1/2 px-4"
        >
          <div className="flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2.5 text-white shadow-lg ring-1 ring-lime-400/60">
            <PartyPopper className="h-4 w-4 text-lime-300" />
            <span className="text-xs font-bold">Bag locked successfully!</span>
            <Lock className="h-3.5 w-3.5 text-lime-300" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}