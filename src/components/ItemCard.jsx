import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, ImageOff, Star, Tag } from "lucide-react";
import { calcItemDiscount, promoLabel } from "@/lib/promoUtils";

const CATEGORY_STYLES = {
  "Urgent Need": { badge: "bg-red-500 text-white", label: "Urgent" },
  Want: { badge: "bg-amber-500 text-white", label: "Want" },
  "Home Upgrade": { badge: "bg-violet-500 text-white", label: "Home" },
};

const PROMO_BADGE_BG = {
  orange: "bg-orange-500",
  red: "bg-red-500",
  purple: "bg-violet-500",
  green: "bg-emerald-500",
  blue: "bg-blue-500",
};

const peso = (n) => "₱" + n.toLocaleString();

function fakeStats(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash) + name.charCodeAt(i);
  const h = Math.abs(hash);
  return { rating: (4 + (h % 10) / 10).toFixed(1), sold: (h % 800) + 20 };
}

export default function ItemCard({ item, index = 0, qty = 0, onIncrement, onDecrement, itemPromo }) {
  const [imgError, setImgError] = useState(false);
  const style = CATEGORY_STYLES[item.category] || { badge: "bg-slate-400 text-white", label: "Item" };
  const stats = fakeStats(item.name);
  const selected = qty > 0;

  // Per-unit discount for display (qty=1)
  const unitDiscount = itemPromo ? calcItemDiscount(item.price, 1, itemPromo) : 0;
  const showDiscountedPrice = unitDiscount > 0;
  const discountedPrice = item.price - unitDiscount;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      whileTap={{ scale: 0.97 }}
      onClick={onIncrement}
      className={`relative flex cursor-pointer flex-col overflow-hidden bg-white transition ${
        selected ? "ring-2 ring-orange-500" : "ring-1 ring-slate-200"
      }`}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-slate-50">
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

        {/* category badge */}
        <span className={`absolute left-0 top-0 rounded-br-lg px-2 py-0.5 text-[9px] font-bold ${style.badge}`}>
          {style.label}
        </span>

        {/* promo discount badge */}
        {itemPromo && (
          <motion.div
            initial={{ scale: 0, x: 10 }}
            animate={{ scale: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className={`absolute left-0 top-7 flex items-center gap-0.5 rounded-br-lg rounded-tr-lg px-2 py-0.5 text-[9px] font-black text-white ${PROMO_BADGE_BG[itemPromo.color] || "bg-orange-500"} shadow`}
          >
            <Tag className="h-2.5 w-2.5" />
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
              className="absolute right-1.5 top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-orange-500 px-1.5 text-[11px] font-black text-white shadow"
            >
              ×{qty}
            </motion.div>
          )}
        </AnimatePresence>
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
              <span className="text-[10px] font-medium text-slate-400 line-through">{peso(item.price)}</span>
            )}
            <p className="text-base font-bold text-orange-500">{peso(showDiscountedPrice ? discountedPrice : item.price)}</p>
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
              whileTap={{ scale: 0.85 }}
              onClick={(e) => { e.stopPropagation(); onIncrement(); }}
              className={`flex h-7 w-7 items-center justify-center rounded-full ${
                selected ? "bg-orange-500 text-white" : "bg-orange-50 text-orange-500"
              }`}
            >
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
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}