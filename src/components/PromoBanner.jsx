import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Ticket, Check, Flame, Zap, Package } from "lucide-react";

const COLOR_MAP = {
  orange: { bg: "from-orange-500 to-amber-500", glow: "shadow-orange-500/40", ring: "ring-orange-400" },
  red: { bg: "from-red-500 to-rose-500", glow: "shadow-red-500/40", ring: "ring-red-400" },
  purple: { bg: "from-violet-500 to-purple-600", glow: "shadow-violet-500/40", ring: "ring-violet-400" },
  green: { bg: "from-emerald-500 to-green-500", glow: "shadow-emerald-500/40", ring: "ring-emerald-400" },
  blue: { bg: "from-blue-500 to-cyan-500", glow: "shadow-blue-500/40", ring: "ring-blue-400" },
};

export default function PromoBanner({ promotions, collectedPromo, onCollect, items }) {
  if (!promotions || promotions.length === 0) return null;

  const itemName = (id) => {
    const it = (items || []).find(i => i.id === id);
    return it ? it.name : "item";
  };

  return (
    <div className="bg-slate-900 py-2.5">
      <div className="mb-1.5 flex items-center gap-1.5 px-3">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1 }}
        >
          <Flame className="h-3.5 w-3.5 text-orange-400" />
        </motion.div>
        <span className="text-[11px] font-black uppercase tracking-wide text-orange-400">
          Flash Vouchers · Tap to Collect
        </span>
      </div>
      <div className="flex gap-2 overflow-x-auto px-3 pb-1 scrollbar-hide" style={{ scrollbarWidth: "none" }}>
        {promotions.map((promo, idx) => {
          const c = COLOR_MAP[promo.color] || COLOR_MAP.orange;
          const isPerItem = !!promo.item_id;
          const collected = !isPerItem && collectedPromo?.id === promo.id;
          return (
            <motion.div
              key={promo.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.08 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => !isPerItem && onCollect(collected ? null : promo)}
              className={`relative flex shrink-0 items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r ${c.bg} px-3 py-2 text-white shadow-lg ${collected ? `ring-2 ${c.ring} ${c.glow}` : c.glow} ${isPerItem ? "cursor-default" : "cursor-pointer"}`}
            >
              {/* shine sweep */}
              <motion.div
                className="absolute inset-0 bg-white/20"
                animate={{ x: ["-120%", "120%"] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut", delay: idx * 0.3 }}
                style={{ width: "40%" }}
              />

              {/* ticket icon */}
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 backdrop-blur">
                {isPerItem ? <Package className="h-4 w-4" /> : collected ? <Check className="h-4 w-4" strokeWidth={3} /> : <Ticket className="h-4 w-4" />}
              </div>

              {/* content */}
              <div className="relative min-w-[100px]">
                <div className="flex items-center gap-1">
                  <Zap className="h-3 w-3 fill-yellow-300 text-yellow-300" />
                  <p className="text-sm font-black leading-none">{promo.badge_text || promo.title}</p>
                </div>
                <p className="mt-0.5 truncate text-[10px] leading-tight text-white/80">
                  {isPerItem ? `On: ${itemName(promo.item_id)}` : promo.title}
                </p>
              </div>

              {/* badge */}
              <div className="relative ml-1 shrink-0">
                <AnimatePresence mode="wait">
                  {isPerItem ? (
                    <motion.span
                      key="auto"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="block rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-bold backdrop-blur"
                    >
                      Auto
                    </motion.span>
                  ) : collected ? (
                    <motion.span
                      key="collected"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="block rounded-full bg-white px-2 py-0.5 text-[10px] font-black text-emerald-600"
                    >
                      ✓ Used
                    </motion.span>
                  ) : (
                    <motion.span
                      key="collect"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="block rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-bold backdrop-blur"
                    >
                      Collect
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}