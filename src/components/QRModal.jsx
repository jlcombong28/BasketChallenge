import React, { useState } from "react";
import { QrCode, ScanLine } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const QR_TARGET = "https://base44.training/guest";
const QR_SRC = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
  QR_TARGET
)}&color=ee4d2d&bgcolor=ffffff`;

export default function QRModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.05 }}
        className="fixed top-4 right-4 z-40 flex items-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-500/40"
      >
        <motion.span
          animate={{ rotate: [0, -8, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="relative"
        >
          <QrCode className="h-5 w-5" />
        </motion.span>
        <span className="hidden sm:inline">Quick QR / My QR</span>
        <span className="sm:hidden">My QR</span>
        <motion.span
          className="absolute inset-0 -z-10 bg-white/20"
          animate={{ x: ["-100%", "200%"] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
        />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, y: 30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white p-6 text-center shadow-2xl"
            >
              <button
                onClick={() => setOpen(false)}
                className="absolute right-4 top-4 rounded-full bg-slate-100 p-1.5 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-orange-100"
              >
                <ScanLine className="h-5 w-5 text-orange-500" />
              </motion.div>
              <h3 className="mb-1 text-xl font-black text-slate-800">My QR Pass</h3>
              <p className="mb-4 text-xs text-slate-400">Basket Shopping Challenge · Session Guest</p>
              <div className="relative mx-auto mb-4 w-fit rounded-2xl bg-white p-3 shadow-inner ring-1 ring-orange-100">
                <img
                  src={QR_SRC}
                  alt="QR code to join the session"
                  className="h-60 w-60"
                />
                <motion.div
                  className="absolute left-2 right-2 h-1 rounded-full bg-orange-500/70"
                  animate={{ top: ["8px", "240px", "8px"] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                />
              </div>
              <p className="px-2 text-sm font-medium text-slate-500">
                Scan to join the session or show to your facilitator.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}