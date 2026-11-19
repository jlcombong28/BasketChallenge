import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, ImageOff, Star, Tag, Flame, Lock, Check } from "lucide-react";
import { calcItemDiscount, promoLabel } from "@/lib/promoUtils";

const CATEGORY_STYLES = {
  "Urgent Need": { badge: "bg-red-500 text-white", label: "Urgent" },
  Want: { badge: "bg-amber-500 text-white", label: "Want" },
  "Home Upgrade": { badge: "bg-violet-500 text-white", label: "Home" },
};

const PROMO_THEME = {
  orange: { badge: "bg-orange-500", frame: "ring-orange-400", glow: "shadow-[0_0_15px_rgba(249,115,22,0.45)]", gradient: "from-orange-400 to-amber-400", text: "text-orange-600" },
  red: { badge: "bg-red-500", frame: "ring-red-400", glow: "shadow-[0_0_15px_rgba(239,68,68,0.45)]", gradient: "from-red-500 to-rose-400", text: "text-red-600" },
  purple: { badge: "bg-violet-500", frame: "ring-violet-400", glow: "shadow-[0_0_15px_rgba(139,92,246,0.45)]", gradient: "from-violet-500 to-purple-400", text: "text-violet-600" },
  green: { badge: "bg-emerald-500", frame: "ring-emerald-400", glow: "shadow-[0_0_15px_rgba(16,185,129,0.45)]", gradient: "from-emerald-500 to-green-400", text: "text-emerald-600" },
  blue: { badge: "bg-blue-500", frame: "ring-blue-400", glow: "shadow-[0_0_15px_rgba(59,130,246,0.45)]", gradient: "from-blue-500 to-cyan-400", text: "text-blue-600" },
};

const peso = (n) => "₱" + n.toLocaleString();

function fakeStats(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash) + name.charCodeAt(i);
  const h = Math.abs(hash);
  return { rating: (4 + (h % 10) / 10).toFixed(1), sold: (h % 800) + 20 };
}

export default function ItemCard({ item, index = 0, qty = 0, onIncrement, onDecrement, itemPromo, locked = false, affordable = false }) {
  const [imgError, setImgError] = useState(false);
  const style = CATEGORY_STYLES[item.category] || { badge: "bg-slate-400 text-white", label: "Item" };
  const stats = fakeStats(item.name);
  const selected = qty > 0;

  const unitDiscount = itemPromo ? calcItemDiscount(item.price, 1, itemPromo) : 0;
  const showDiscountedPrice = unitDiscount > 0;
  const discountedPrice = item.price - unitDiscount;

  const hasPromo = !!itemPromo;
  const theme = hasPromo ? (PROMO_THEME[itemPromo.color] || PROMO_THEME.orange) : null;
  const discountPct = showDiscountedPrice && item.price > 0 ? Math.round((unitDiscount / item.price) * 100) : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      whileTap={locked ? {} : { scale: 0.97 }}
      onClick={() => { if (!locked) onIncrement(); }}
      className={`relative flex flex-col overflow-hidden bg-white transition ${
        locked ? "cursor-not-allowed opacity-60 grayscale" : "cursor-pointer"
      } ${
        selected
          ? "ring-2 ring-orange-500"
          : hasPromo
            ? `ring-2 ${theme.frame} ${theme.glow}`
            : "ring-1 ring-slate-200"
      }`}
    >
      {/* Animated gradient border bar for promo items */}
      {hasPromo && (
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: index * 0.04 + 0.3, duration: 0.5 }}
          className={`absolute left-0 right-0 top-0 z-20 h-1 origin-left bg-gradient-to-r ${theme.gradient}`}
        />
      )}

      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-slate-50">
        {/* Pop-out animation for promo item image */}
        <motion.div
          animate={hasPromo ? { scale: [1, 1.06, 1] } : { scale: 1 }}
          transition={hasPromo ? { duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: index * 0.04 + 0.6 } : {}}
          className="h-full w-full"
        >
          {!imgError ? (
            <img
              src={item.image}
              alt={item.name}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center text-slate-300">
              <ImageOff className="h-7 w-7" />
              <span className="mt-1 text-3xl">{item.emoji}</span>
            </div>
          )}
        </motion.div>

        {/* Shimmer sweep overlay for promos */}
        {hasPromo && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: "200%" }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2, delay: index * 0.04 + 1, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-transparent via-white/40 to-transparent"
          />
        )}

        {/* category badge */}
        <span className={`absolute left-0 top-0 z-10 rounded-br-lg px-2 py-0.5 text-[9px] font-bold ${style.badge}`}>
          {style.label}
        </span>

        {/* Big animated discount % badge — first-time pop */}
        {hasPromo && discountPct > 0 && (
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 250, damping: 10, delay: index * 0.04 + 0.4 }}
            className={`absolute right-1 top-1 z-20 flex flex-col items-center justify-center rounded-full ${theme.badge} px-2 py-1 text-white shadow-lg`}
          >
            <span className="text-[10px] font-black leading-none">-{discountPct}%</span>
          </motion.div>
        )}

        {/* promo discount label badge */}
        {hasPromo && (
          <motion.div
            initial={{ scale: 0, x: 10 }}
            animate={{ scale: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 15, delay: index * 0.04 + 0.5 }}
            className={`absolute left-0 top-7 z-20 flex items-center gap-0.5 rounded-br-lg rounded-tr-lg px-2 py-0.5 text-[9px] font-black text-white ${theme.badge} shadow`}
          >
            <Flame className="h-2.5 w-2.5" />
            {promoLabel(itemPromo)}
          </motion.div>
        )}

        {/* qty badge */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="absolute right-1.5 bottom-1.5 z-40 flex h-6 min-w-6 items-center justify-center rounded-full bg-orange-500 px-1.5 text-[11px] font-black text-white shadow"
            >
              ×{qty}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Affordable: fits the remaining budget */}
        {affordable && !locked && (
          <span className="absolute bottom-1.5 left-1.5 z-20 flex items-center gap-0.5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wide text-white shadow">
            <Check className="h-2 w-2" strokeWidth={4} /> Affordable
          </span>
        )}

        {/* Locked: cannot fit remaining budget */}
        {locked && (
          <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-1 bg-slate-900/85 py-1 text-[9px] font-black uppercase tracking-wide text-white">
            <Lock className="h-2.5 w-2.5" /> Over budget
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-2">
        <h3 className="line-clamp-2 text-xs font-medium leading-tight text-slate-700 min-h-[2rem]">
          {item.name}
        </h3>
        {item.sub && (
          <p className="mt-0.5 text-[10px] text-slate-400">{item.sub}</p>
        )}

        {/* rating */}
        <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-amber-500">{stats.rating}</span>
          <span>·</span>
          <span>{stats.sold} sold</span>
        </div>

        {/* price + qty controls */}
        <div className="mt-1 flex items-center justify-between">
          <div className="flex flex-col">
            {showDiscountedPrice && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[10px] font-medium text-slate-400 line-through"
              >
                {peso(item.price)}
              </motion.span>
            )}
            <div className="flex items-baseline gap-1">
              {showDiscountedPrice && (
                <motion.span
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 12, delay: index * 0.04 + 0.6 }}
                  className={`text-[9px] font-black ${theme.text}`}
                >
                  NOW
                </motion.span>
              )}
              <p className={`text-base font-bold ${hasPromo ? theme.text : "text-orange-500"}`}>
                {peso(showDiscountedPrice ? discountedPrice : item.price)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <AnimatePresence>
              {selected && (
                <motion.button
                  key="minus"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  whileTap={{ scale: 0.85 }}
                  onClick={(e) => { e.stopPropagation(); onDecrement(); }}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-orange-500"
                >
                  <Minus className="h-3.5 w-3.5" strokeWidth={3} />
                </motion.button>
              )}
            </AnimatePresence>
            <motion.div
              whileTap={locked ? {} : { scale: 0.85 }}
              onClick={(e) => { e.stopPropagation(); if (!locked) onIncrement(); }}
              className={`flex h-7 w-7 items-center justify-center rounded-full ${
                locked && !selected
                  ? "bg-slate-200 text-slate-500"
                  : selected ? "bg-orange-500 text-white" : "bg-orange-50 text-orange-500"
              }`}
            >
              {locked && !selected ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
              <AnimatePresence mode="wait">
                {selected ? (
                  <motion.span key="qty" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    className="text-xs font-black">
                    {qty}
                  </motion.span>
                ) : (
                  <motion.span key="plus" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <Plus className="h-4 w-4" strokeWidth={3} />
                  </motion.span>
                )}
              </AnimatePresence>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}