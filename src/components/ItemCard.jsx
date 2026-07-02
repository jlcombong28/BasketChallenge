import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Check, ImageOff } from "lucide-react";

const CATEGORY_STYLES = {
  "Urgent Need": { badge: "bg-red-100 text-red-600", dot: "bg-red-500" },
  Want: { badge: "bg-amber-100 text-amber-600", dot: "bg-amber-500" },
  "Home Upgrade": { badge: "bg-violet-100 text-violet-600", dot: "bg-violet-500" },
};

const peso = (n) => "₱" + n.toLocaleString();

export default function ItemCard({ item, index = 0, selected, onToggle }) {
  const [imgError, setImgError] = useState(false);
  const style = CATEGORY_STYLES[item.category] || {
    badge: "bg-slate-100 text-slate-600",
    dot: "bg-slate-400",
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{
        opacity: 1,
        scale: 1,
        y: [0, -6, 0],
      }}
      transition={{
        opacity: { duration: 0.3 },
        scale: { duration: 0.3 },
        y: { repeat: Infinity, duration: 3, ease: "easeInOut", delay: index * 0.12 },
      }}
      whileTap={{ scale: 0.97 }}
      whileHover={{ y: -10, scale: 1.03 }}
      onClick={onToggle}
      className={`relative flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-white shadow-md transition ${
        selected ? "ring-2 ring-orange-500 shadow-orange-200" : "ring-1 ring-slate-100"
      }`}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        {!imgError ? (
          <motion.img
            src={item.image}
            alt={item.name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
            initial={{ scale: 1.15 }}
            animate={{ scale: selected ? 1.05 : 1.1 }}
            transition={{ duration: 0.4 }}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-slate-300">
            <ImageOff className="h-8 w-8" />
            <span className="mt-1 text-3xl">{item.emoji}</span>
          </div>
        )}

        {/* gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

        {/* category badge */}
        <span
          className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${style.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
          {item.category}
        </span>

        {/* selected check */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg"
            >
              <Check className="h-4 w-4" strokeWidth={3} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* emoji float */}
        <motion.span
          animate={{ y: [0, -4, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-2 right-2 text-2xl drop-shadow-lg"
        >
          {item.emoji}
        </motion.span>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-2.5">
        <h3 className="text-xs font-bold leading-tight text-slate-800">
          {item.name}
        </h3>
        {item.sub && (
          <p className="text-[10px] font-medium text-slate-400">{item.sub}</p>
        )}
        <div className="mt-1 flex items-end justify-between">
          <p className="text-base font-black text-orange-600">{peso(item.price)}</p>
        </div>
      </div>

      {/* Add/Remove button */}
      <motion.div
        className={`flex items-center justify-center gap-1 py-2 text-xs font-bold transition ${
          selected
            ? "bg-orange-500 text-white"
            : "bg-orange-50 text-orange-600"
        }`}
      >
        <AnimatePresence mode="wait">
          {selected ? (
            <motion.span
              key="remove"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-center gap-1"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={3} /> In Bag
            </motion.span>
          ) : (
            <motion.span
              key="add"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={3} /> Add to Bag
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}