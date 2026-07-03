import React from "react";
import { motion } from "framer-motion";

const FLOATERS = [
  { emoji: "🪙", x: "8%", y: "18%", dur: 4, delay: 0 },
  { emoji: "🏷️", x: "88%", y: "22%", dur: 5, delay: 0.5 },
  { emoji: "✨", x: "18%", y: "72%", dur: 3, delay: 0.3 },
  { emoji: "💰", x: "82%", y: "68%", dur: 4.5, delay: 0.8 },
  { emoji: "🛒", x: "12%", y: "45%", dur: 3.5, delay: 1 },
  { emoji: "⭐", x: "78%", y: "50%", dur: 4, delay: 0.6 },
  { emoji: "📦", x: "90%", y: "80%", dur: 5, delay: 0.4 },
  { emoji: "🥫", x: "5%", y: "85%", dur: 4.5, delay: 0.7 },
];

export default function BgFloaters({ opacity = 0.5 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {FLOATERS.map((f, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity, scale: 1, y: [0, -25, 0], rotate: [0, 8, 0] }}
          transition={{
            opacity: { delay: f.delay, duration: 0.6 },
            scale: { delay: f.delay, duration: 0.6 },
            y: { repeat: Infinity, duration: f.dur, delay: f.delay },
            rotate: { repeat: Infinity, duration: f.dur * 1.5, delay: f.delay },
          }}
          className="absolute text-2xl"
          style={{ left: f.x, top: f.y }}
        >
          {f.emoji}
        </motion.div>
      ))}
    </div>
  );
}