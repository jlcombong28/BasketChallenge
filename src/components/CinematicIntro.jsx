import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { ShoppingBasket, SkipForward, Sparkles } from "lucide-react";
import { peso } from "@/lib/budget";

const BLUE = "#4A9AF4";
const LIME = "#5AFE03";

const FLOATERS = [
  { emoji: "🪙", x: "12%", y: "25%", dur: 3, delay: 0.4 },
  { emoji: "🏷️", x: "82%", y: "28%", dur: 4, delay: 0.7 },
  { emoji: "🛒", x: "8%", y: "68%", dur: 3.5, delay: 0.6 },
  { emoji: "💰", x: "85%", y: "62%", dur: 4.5, delay: 0.9 },
  { emoji: "📦", x: "20%", y: "80%", dur: 5, delay: 0.5 },
  { emoji: "🥫", x: "75%", y: "82%", dur: 4, delay: 0.8 },
  { emoji: "🍎", x: "15%", y: "45%", dur: 3.8, delay: 1.1 },
  { emoji: "🧹", x: "88%", y: "45%", dur: 4.2, delay: 0.3 },
];

export default function CinematicIntro({ onComplete, budget = 5000 }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 5500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ backgroundColor: BLUE }}>
      {/* Camera zoom container */}
      <motion.div
        initial={{ scale: 1.2 }}
        animate={{ scale: 1 }}
        transition={{ duration: 5.5, ease: "easeOut" }}
        className="absolute inset-0"
      >
        {/* Store aisle perspective floor */}
        <div
          className="absolute bottom-0 left-0 right-0 h-1/2"
          style={{
            transform: "perspective(500px) rotateX(55deg)",
            transformOrigin: "bottom",
            background: "linear-gradient(to top, rgba(255,255,255,0.18), transparent 70%)",
          }}
        />

        {/* Shelf lines */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 0.25, scaleX: 1 }}
            transition={{ delay: 0.3 + i * 0.2, duration: 0.6 }}
            className="absolute left-0 right-0 h-1 bg-white/30 origin-left"
            style={{ top: `${35 + i * 15}%` }}
          />
        ))}

        {/* Floating grocery elements */}
        {FLOATERS.map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.7, scale: 1, y: [0, -25, 0] }}
            transition={{
              opacity: { delay: f.delay, duration: 0.5 },
              scale: { delay: f.delay, duration: 0.5 },
              y: { repeat: Infinity, duration: f.dur, delay: f.delay },
            }}
            className="absolute text-3xl"
            style={{ left: f.x, top: f.y }}
          >
            {f.emoji}
          </motion.div>
        ))}

        {/* Sparkles */}
        {[
          { x: "30%", y: "20%", d: 0.5 },
          { x: "65%", y: "18%", d: 0.8 },
          { x: "40%", y: "75%", d: 1 },
          { x: "60%", y: "70%", d: 1.3 },
        ].map((s, i) => (
          <motion.div
            key={`sp-${i}`}
            initial={{ opacity: 0, scale: 0, rotate: 0 }}
            animate={{ opacity: 1, scale: [0, 1.2, 1], rotate: 180 }}
            transition={{
              opacity: { delay: s.d, duration: 0.4 },
              scale: { delay: s.d, duration: 0.6, repeat: Infinity, repeatDelay: 1.5 },
              rotate: { delay: s.d, duration: 3, repeat: Infinity, ease: "linear" },
            }}
            className="absolute"
            style={{ left: s.x, top: s.y }}
          >
            <Sparkles className="h-5 w-5 text-yellow-300 drop-shadow" />
          </motion.div>
        ))}

        {/* Shopping basket floating in from left */}
        <motion.div
          initial={{ x: -250, opacity: 0, scale: 0.5 }}
          animate={{ x: 0, opacity: 1, scale: 1 }}
          transition={{ delay: 1, type: "spring", stiffness: 80, damping: 12 }}
          className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2"
        >
          <motion.div
            animate={{ y: [0, -15, 0], rotate: [-4, 4, -4] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          >
            <ShoppingBasket className="h-24 w-24 text-white drop-shadow-2xl" strokeWidth={1.5} />
          </motion.div>
        </motion.div>

        {/* ₱5,000 budget card dropping */}
        <motion.div
          initial={{ y: -350, opacity: 0, scale: 0.7 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ delay: 2.2, type: "spring", stiffness: 100, damping: 10 }}
          className="absolute left-1/2 top-[60%] -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 2, delay: 2.8 }}
            className="rounded-2xl bg-white px-7 py-3 text-center"
            style={{ boxShadow: `0 0 0 3px ${LIME}, 0 0 25px ${LIME}66, 0 8px 30px rgba(0,0,0,0.2)` }}
          >
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Budget</p>
            <p className="text-3xl font-black" style={{ color: BLUE }}>{peso(budget)}</p>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Animated text — line by line */}
      <div className="absolute inset-x-0 top-[14%] z-10 flex flex-col items-center px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.8, duration: 0.6 }}
          className="text-xl font-bold text-white drop-shadow-lg sm:text-2xl"
        >
          Your shopping mission begins now.
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3.8, duration: 0.6 }}
          className="mt-2 text-lg font-semibold text-white/90 drop-shadow sm:text-xl"
        >
          You have {peso(budget)}. Choose wisely.
        </motion.p>
      </div>

      {/* Skip Intro button */}
      <button
        onClick={onComplete}
        className="absolute right-4 top-4 z-20 flex items-center gap-1.5 rounded-full bg-white/20 px-4 py-2 text-xs font-bold text-white backdrop-blur transition hover:bg-white/30"
      >
        <SkipForward className="h-3.5 w-3.5" /> Skip Intro
      </button>
    </div>
  );
}