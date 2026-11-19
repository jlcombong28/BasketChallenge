import React from "react";
import { motion } from "framer-motion";
import { ShoppingBasket, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import BgFloaters from "@/components/BgFloaters";
import useSecretTaps from "@/lib/useSecretTaps";
import { peso } from "@/lib/budget";

const BLUE = "#4A9AF4";

export default function PlayerIntro({ name, setName, onNext, budget = 5000, onSecretTap }) {
  const tapBrand = useSecretTaps(5, onSecretTap);

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-6"
      style={{ backgroundColor: BLUE }}
    >
      <BgFloaters opacity={0.4} />

      {/* Branding */}
      <div
        onClick={tapBrand}
        className="absolute left-5 top-4 z-20 select-none text-xs font-semibold tracking-wide text-black"
      >
        Basket Shopping Challenge 2026
      </div>
      <div className="absolute bottom-4 left-5 z-20 text-[10px] font-medium text-black/70">
        Private &amp; Confidential
      </div>

      {/* Glassmorphism card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 150, damping: 15 }}
        className="relative w-full max-w-md rounded-3xl bg-white/15 p-8 backdrop-blur-xl ring-1 ring-white/25"
      >
        {/* 3D basket icon */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
          className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20"
        >
          <ShoppingBasket className="h-10 w-10 text-white" strokeWidth={1.5} />
        </motion.div>

        <h2 className="text-center text-2xl font-black leading-tight text-white">
          Ready for Your ₱{(budget / 1000).toLocaleString()}K Shopping Mission?
        </h2>
        <p className="mt-2 text-center text-sm text-white/80">
          Enter your name and prepare to build the best basket without exceeding your budget.
        </p>

        <div className="mt-6">
          <label className="mb-1.5 block text-xs font-bold text-white/90">Shopper Name</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && name.trim() && onNext()}
            placeholder="Enter your name"
            className="h-12 rounded-xl border-white/30 bg-white/90 text-base font-medium text-slate-800 placeholder:text-slate-400 focus-visible:ring-white"
          />
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: name.trim() ? 1.02 : 1 }}
          onClick={onNext}
          disabled={!name.trim()}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white text-base font-bold transition disabled:cursor-not-allowed disabled:opacity-40"
          style={{ color: BLUE }}
        >
          <ShoppingBasket className="h-5 w-5" />
          Start My Shopping Quest
          <motion.div
            animate={{ x: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
          >
            <ArrowRight className="h-4 w-4" />
          </motion.div>
        </motion.button>

        <p className="mt-4 text-center text-xs font-medium text-white/70">
          🛒 Budget: {peso(budget)} • Choose only what fits your basket
        </p>
      </motion.div>
    </div>
  );
}