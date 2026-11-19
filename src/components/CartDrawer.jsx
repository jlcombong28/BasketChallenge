import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingCart, Ticket } from "lucide-react";
import { calcItemDiscount, promoLabel } from "@/lib/promoUtils";

const peso = (n) => "₱" + n.toLocaleString();

export default function CartDrawer({
  open,
  onClose,
  lines,
  itemPromoMap,
  onIncrement,
  onDecrement,
  onRemove,
  subtotal,
  total,
  totalDiscount,
  remaining,
  overBudget,
  itemCount,
  onCheckout,
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-orange-500 px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                <h2 className="text-base font-black">Your Basket ({itemCount})</h2>
              </div>
              <button onClick={onClose} className="rounded-full bg-white/20 p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Lines */}
            <div className="flex-1 overflow-y-auto px-4 py-3">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
                  <ShoppingCart className="mb-2 h-10 w-10" />
                  <p className="text-sm font-medium">Your basket is empty</p>
                  <p className="text-xs">Tap any item to add it.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {lines.map(({ item, qty }) => {
                    const promo = itemPromoMap[item.id];
                    const unit = item.price - (promo ? calcItemDiscount(item.price, 1, promo) : 0);
                    return (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        className="flex gap-2 rounded-xl bg-slate-50 p-2 ring-1 ring-slate-100"
                      >
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xl">{item.emoji}</div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-slate-800">{item.name}</p>
                          <p className="flex items-baseline gap-1 text-[11px]">
                            {unit < item.price && (
                              <span className="text-slate-400 line-through">{peso(item.price)}</span>
                            )}
                            <span className="font-black text-orange-500">{peso(unit)}</span>
                            {promo && (
                              <span className="flex items-center gap-0.5 rounded bg-emerald-100 px-1 text-[9px] font-bold text-emerald-600">
                                <Ticket className="h-2 w-2" /> {promoLabel(promo)}
                              </span>
                            )}
                          </p>

                          <div className="mt-1 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => onDecrement(item.id)}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-500"
                              >
                                <Minus className="h-3 w-3" strokeWidth={3} />
                              </button>
                              <span className="min-w-4 text-center text-xs font-black text-slate-700">{qty}</span>
                              <button
                                onClick={() => onIncrement(item.id)}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-white"
                              >
                                <Plus className="h-3 w-3" strokeWidth={3} />
                              </button>
                            </div>
                            <span className="text-xs font-black text-slate-700">{peso(unit * qty)}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => onRemove(item.id)}
                          className="self-start rounded-lg bg-red-50 p-1.5 text-red-500"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-200 px-4 py-3">
              {totalDiscount > 0 && (
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-600">Discounts</span>
                  <span className="font-bold text-emerald-600">−{peso(totalDiscount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Subtotal</span>
                <span className="text-xs text-slate-400 line-through">{peso(subtotal)}</span>
              </div>
              <div className="mt-0.5 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">Total</span>
                <span className="text-lg font-black text-orange-500">{peso(total)}</span>
              </div>
              <p className={`mt-0.5 text-[11px] font-bold ${overBudget ? "text-red-500" : "text-slate-500"}`}>
                {overBudget ? `Over by ${peso(Math.abs(remaining))}` : `${peso(remaining)} left of fund`}
              </p>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onCheckout}
                disabled={itemCount === 0 || overBudget}
                className="mt-2 w-full rounded-xl bg-orange-500 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/30 disabled:opacity-40"
              >
                Check Out
              </motion.button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}