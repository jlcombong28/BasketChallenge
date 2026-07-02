import React from "react";
import { ShoppingBag, Sparkles, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";

export default function Onboarding({ name, setName, onStart }) {
  return (
    <div className="relative flex min-h-screen flex-1 flex-col items-center justify-center overflow-hidden px-6 py-20">
      {/* floating decorative blobs */}
      <motion.div
        className="absolute -left-10 top-20 h-40 w-40 rounded-full bg-orange-300/30 blur-2xl"
        animate={{ y: [0, 20, 0], x: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 6 }}
      />
      <motion.div
        className="absolute -right-10 bottom-20 h-48 w-48 rounded-full bg-rose-300/30 blur-2xl"
        animate={{ y: [0, -20, 0], x: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 7 }}
      />

      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
        className="relative mb-6"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
          className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-orange-500 to-rose-500 shadow-2xl shadow-orange-500/40"
        >
          <span className="text-4xl font-black tracking-tight text-white">44</span>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
            className="absolute -right-2 -top-2"
          >
            <Sparkles className="h-6 w-6 text-amber-400 drop-shadow" />
          </motion.div>
        </motion.div>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-5xl font-black tracking-tight text-slate-800"
      >
        Base<span className="text-orange-500"> 44</span>
      </motion.h1>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mb-8 mt-2 flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-600"
      >
        <Zap className="h-3.5 w-3.5" /> THE BUDOL BUDGET CHALLENGE
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="w-full max-w-sm rounded-3xl bg-white/90 p-6 shadow-2xl shadow-orange-200/50 ring-1 ring-orange-100 backdrop-blur"
      >
        <label className="mb-2 block text-sm font-bold text-slate-600">
          Enter your name to start the activity
        </label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onStart()}
          placeholder="Your name"
          className="mb-4 h-12 rounded-xl border-orange-100 bg-orange-50/50 text-base font-medium focus-visible:ring-orange-400"
        />
        <motion.button
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.02 }}
          onClick={onStart}
          disabled={!name.trim()}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 text-base font-bold text-white shadow-lg shadow-orange-500/30 transition disabled:opacity-40 disabled:shadow-none"
        >
          <ShoppingBag className="h-5 w-5" />
          Enter Shopping Mall
        </motion.button>
        <p className="mt-3 text-center text-xs text-slate-400">
          🎮 Level 1 · Fund ₱5,000 · 5 items to choose
        </p>
      </motion.div>
    </div>
  );
}