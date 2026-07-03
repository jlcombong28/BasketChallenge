import React from "react";
import { ShoppingBag, Sparkles, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";

const BLUE = "#4A9AF4";
const LIME = "#5AFE03";

export default function Onboarding({ name, setName, onStart }) {
  return (
    <div
      className="relative flex min-h-screen flex-col overflow-hidden"
      style={{ backgroundColor: BLUE }}
    >
      {/* Top-left branding */}
      <div className="absolute left-5 top-4 z-20 text-xs font-semibold tracking-wide text-black">
        Basket Shopping Challenge 2026
      </div>

      {/* Bottom-left disclaimer */}
      <div className="absolute bottom-4 left-5 z-20 text-[10px] font-medium text-black/70">
        Private &amp; Confidential
      </div>

      {/* Decorative floating circles */}
      <motion.div
        className="absolute left-[-30px] top-1/3 h-32 w-32 rounded-full bg-white/10 blur-xl"
        animate={{ y: [0, 20, 0] }}
        transition={{ repeat: Infinity, duration: 6 }}
      />
      <motion.div
        className="absolute right-[-20px] top-1/4 h-24 w-24 rounded-full bg-white/10 blur-xl"
        animate={{ y: [0, -15, 0] }}
        transition={{ repeat: Infinity, duration: 5 }}
      />

      {/* Main content — two column on desktop, stacked on mobile */}
      <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-16 md:flex-row md:items-center md:justify-between md:px-16 lg:px-24">
        {/* Left: headline + input */}
        <div className="flex w-full max-w-lg flex-col items-start">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-3 flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-white" />
            Budget Simulator
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl font-black leading-tight text-white sm:text-4xl lg:text-5xl"
          >
            Basket Shopping Challenge
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-3 text-base font-semibold leading-snug text-white/90 sm:text-lg"
          >
            If you suddenly got extra budget right now, which of the removed items would you pull back into the bag?
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 w-full max-w-sm rounded-2xl bg-white/15 p-4 backdrop-blur-md ring-1 ring-white/20"
          >
            <label className="mb-1.5 block text-xs font-bold text-white/90">
              Enter your name to start
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onStart()}
              placeholder="Your name"
              className="mb-3 h-11 rounded-xl border-white/30 bg-white/90 text-base font-medium text-slate-800 placeholder:text-slate-400 focus-visible:ring-white"
            />
            <motion.button
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.02 }}
              onClick={onStart}
              disabled={!name.trim()}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-base font-bold transition disabled:opacity-40"
              style={{ color: BLUE }}
            >
              <ShoppingBag className="h-5 w-5" />
              Start Challenge
              <ArrowRight className="h-4 w-4" />
            </motion.button>
            <p className="mt-2.5 text-center text-[11px] font-medium text-white/70">
              🎮 Fund ₱5,000 · Pick your items wisely
            </p>
          </motion.div>
        </div>

        {/* Right: shopping bag visual with neon lime outline */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 150, damping: 14, delay: 0.2 }}
          className="relative flex shrink-0 items-center justify-center"
        >
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="relative"
          >
            {/* Neon lime glow */}
            <div
              className="absolute inset-0 rounded-3xl blur-2xl"
              style={{ backgroundColor: LIME, opacity: 0.3 }}
            />
            {/* White bag card with lime neon border */}
            <div
              className="relative flex h-52 w-52 flex-col items-center justify-center rounded-3xl bg-white shadow-2xl"
              style={{
                boxShadow: `0 0 0 3px ${LIME}, 0 0 25px ${LIME}66, 0 8px 40px rgba(0,0,0,0.15)`,
              }}
            >
              {/* Bag handles */}
              <div className="absolute -top-4 left-1/2 flex -translate-x-1/2 gap-6">
                <div
                  className="h-8 w-5 rounded-t-full border-2 border-b-0"
                  style={{ borderColor: LIME }}
                />
                <div
                  className="h-8 w-5 rounded-t-full border-2 border-b-0"
                  style={{ borderColor: LIME }}
                />
              </div>

              <ShoppingBag
                className="h-20 w-20"
                style={{ color: BLUE }}
                strokeWidth={1.5}
              />
              <span
                className="mt-2 text-lg font-black tracking-tight"
                style={{ color: BLUE }}
              >
                BASKET
              </span>
              <span
                className="text-[10px] font-bold uppercase tracking-widest"
                style={{ color: BLUE, opacity: 0.6 }}
              >
                Challenge
              </span>
            </div>

            {/* Floating sparkles around bag */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
              className="absolute -right-3 -top-3"
            >
              <Sparkles className="h-5 w-5 text-white drop-shadow" />
            </motion.div>
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 5, ease: "linear" }}
              className="absolute -bottom-2 -left-2"
            >
              <Sparkles className="h-4 w-4 text-white/80 drop-shadow" />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}