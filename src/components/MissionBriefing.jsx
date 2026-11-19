import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import BgFloaters from "@/components/BgFloaters";
import useSecretTaps from "@/lib/useSecretTaps";
import { peso } from "@/lib/budget";

const BLUE = "#4A9AF4";
const LIME = "#5AFE03";

const buildNarration = (budget) => [
  `You are entering the store with only ${peso(budget)}.`,
  "Every item has a price, but not every item can fit your budget.",
  "Choose the products you value most and keep an eye on your remaining balance.",
];

const INSTRUCTIONS = [
  { emoji: "🛒", text: "Select your items" },
  { emoji: "💰", text: "Track your remaining budget" },
  { emoji: "✅", text: "Complete your basket" },
];

export default function MissionBriefing({ name, onStart, budget = 5000, onSecretTap }) {
  const tapBrand = useSecretTaps(5, onSecretTap);
  const narration = buildNarration(budget);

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

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 150, damping: 15 }}
        className="relative w-full max-w-md rounded-3xl bg-white/15 p-8 backdrop-blur-xl ring-1 ring-white/25"
      >
        {/* Episode badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mb-3 w-fit rounded-full px-4 py-1 text-xs font-black uppercase tracking-widest text-white"
          style={{ backgroundColor: LIME, color: BLUE }}
        >
          Episode 1
        </motion.div>

        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center text-2xl font-black text-white"
        >
          Build Your Basket
        </motion.h2>

        {/* Narration */}
        <div className="mt-5 space-y-2.5">
          {narration.map((line, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, x: -25 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.6 }}
              className="text-sm font-medium leading-snug text-white/90"
            >
              {line}
            </motion.p>
          ))}
        </div>

        {/* Instruction icons */}
        <div className="mt-6 flex justify-around gap-2">
          {INSTRUCTIONS.map((inst, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0, y: 25 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 2.2 + i * 0.35, type: "spring", stiffness: 200, damping: 12 }}
              className="flex flex-col items-center gap-1.5"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 2, delay: 2.5 + i * 0.3 }}
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-2xl ring-1 ring-white/20"
              >
                {inst.emoji}
              </motion.div>
              <p className="text-center text-[10px] font-bold leading-tight text-white/80">
                {inst.text}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3.5 }}
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.02 }}
          onClick={onStart}
          className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white text-base font-bold"
          style={{ color: BLUE }}
        >
          Begin Shopping Quest
          <motion.div
            animate={{ x: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
          >
            <ArrowRight className="h-4 w-4" />
          </motion.div>
        </motion.button>
      </motion.div>
    </div>
  );
}