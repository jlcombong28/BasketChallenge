import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Wallet, Loader2, Tag, Truck, Ticket, Package } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { calcDiscount, calcAllItemDiscounts, promoLabel } from "@/lib/promoUtils";

const peso = (n) => "₱" + n.toLocaleString();

export default function CheckoutPage({ name, items, promotion, itemPromos, startTime, onBack, onPlaceOrder, budget = 5000 }) {
  const [placing, setPlacing] = useState(false);

  const itemPromoMap = useMemo(() => {
    const m = {};
    (itemPromos || []).forEach(p => { if (p.item_id) m[p.item_id] = p; });
    return m;
  }, [itemPromos]);

  const subtotal = items.reduce((s, i) => s + i.price, 0);
  const itemDiscount = calcAllItemDiscounts(items, itemPromoMap);
  const cartDiscount = promotion ? calcDiscount(subtotal, promotion, items) : 0;
  const totalDiscount = itemDiscount + cartDiscount;
  const total = subtotal - totalDiscount;
  const remaining = budget - total;

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      await base44.entities.ChallengeResult.create({
        user_name: name,
        total_spent: total,
        item_count: items.length,
        items_json: JSON.stringify(items.map(i => ({ name: i.name, price: i.price, category: i.category, sub: i.sub }))),
        duration_seconds: startTime ? Math.round((Date.now() - startTime) / 1000) : 0,
        locked: true,
      });
    } catch (e) { /* training sim */ }
    setPlacing(false);
    onPlaceOrder();
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 mx-auto flex w-full max-w-3xl items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <button
          type="button"
          onClick={onBack}
          className="relative z-50 flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 active:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-base font-bold text-slate-800">Checkout</h1>
      </header>

      <div className="mx-auto max-w-3xl space-y-2 p-3">
        {/* Delivery address */}
        <div className="flex items-start gap-3 rounded-lg bg-white p-3">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
          <div>
            <p className="text-sm font-bold text-slate-800">Delivery Address</p>
            <p className="text-xs text-slate-500">{name} · Base 44 Training Center</p>
            <p className="text-xs text-slate-400">2nd Floor, Workshop Room · Metro Manila</p>
          </div>
        </div>

        {/* Items */}
        <div className="rounded-lg bg-white p-3">
          <p className="mb-2 text-xs font-bold text-slate-400">
            Order Summary ({items.length} item{items.length !== 1 ? "s" : ""})
          </p>
          <div className="space-y-2">
            {items.map((item, idx) => {
              const promo = itemPromoMap[item.id];
              const unitDiscount = promo ? calcAllItemDiscounts([item], itemPromoMap) : 0;
              return (
                <motion.div
                  key={item.id || idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex gap-3 border-b border-slate-100 pb-2 last:border-0"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="line-clamp-2 text-sm font-medium text-slate-700">{item.name}</p>
                    {item.sub && <p className="text-xs text-slate-400">{item.sub}</p>}
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                        {item.category}
                      </span>
                      {promo && (
                        <span className="flex items-center gap-0.5 rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-600">
                          <Package className="h-2.5 w-2.5" /> {promoLabel(promo)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    {unitDiscount > 0 && (
                      <p className="text-[10px] text-slate-400 line-through">{peso(item.price)}</p>
                    )}
                    <p className="text-sm font-bold text-orange-500">{peso(item.price - unitDiscount)}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Item discounts applied */}
        {itemDiscount > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 rounded-lg bg-gradient-to-r from-orange-50 to-amber-50 p-3 ring-1 ring-orange-200"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white">
              <Package className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-orange-700">Item Promotions Applied</p>
              <p className="text-xs text-orange-600">Auto-applied per-item discounts</p>
            </div>
            <p className="text-sm font-black text-orange-600">−{peso(itemDiscount)}</p>
          </motion.div>
        )}

        {/* Cart voucher applied */}
        {promotion && cartDiscount > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 rounded-lg bg-gradient-to-r from-emerald-50 to-green-50 p-3 ring-1 ring-emerald-200"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
              <Ticket className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-emerald-700">{promoLabel(promotion)} Applied!</p>
              <p className="text-xs text-emerald-600">{promotion.title}</p>
            </div>
            <p className="text-sm font-black text-emerald-600">−{peso(cartDiscount)}</p>
          </motion.div>
        )}

        {/* Payment method */}
        <div className="flex items-center gap-3 rounded-lg bg-white p-3">
          <Wallet className="h-5 w-5 text-orange-500" />
          <div className="flex-1">
            <p className="text-sm font-bold text-slate-800">Budget Fund</p>
            <p className="text-xs text-slate-400">Allocated: {peso(budget)} · Remaining after: {peso(remaining)}</p>
          </div>
          <span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-bold text-orange-500">Active</span>
        </div>

        {/* Order summary */}
        <div className="rounded-lg bg-white p-3">
          <p className="mb-2 text-xs font-bold text-slate-400">Payment Details</p>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Merchandise Subtotal</span>
              <span>{peso(subtotal)}</span>
            </div>
            {itemDiscount > 0 && (
              <div className="flex justify-between text-orange-600">
                <span className="flex items-center gap-1"><Package className="h-3.5 w-3.5" /> Item Discounts</span>
                <span className="font-bold">−{peso(itemDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500">
              <span className="flex items-center gap-1"><Truck className="h-3.5 w-3.5" /> Shipping Fee</span>
              <span className="text-emerald-500">FREE</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span className="flex items-center gap-1"><Tag className="h-3.5 w-3.5" /> Cart Voucher</span>
              <span className="font-bold text-emerald-500">{cartDiscount > 0 ? `−${peso(cartDiscount)}` : "₱0"}</span>
            </div>
            <div className="mt-1 flex justify-between border-t border-slate-100 pt-1.5 font-bold text-slate-800">
              <span>Total Payment</span>
              <span className="text-orange-500">{peso(total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom place order bar */}
      <div className="fixed bottom-0 left-1/2 z-30 flex w-full max-w-3xl -translate-x-1/2 items-center justify-between border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <div>
          <p className="text-[11px] text-slate-400">Total</p>
          {totalDiscount > 0 ? (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400 line-through">{peso(subtotal)}</span>
              <p className="text-lg font-bold text-orange-500">{peso(total)}</p>
            </div>
          ) : (
            <p className="text-lg font-bold text-orange-500">{peso(total)}</p>
          )}
        </div>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={handlePlaceOrder}
          disabled={placing}
          className="flex items-center gap-2 rounded-md bg-orange-500 px-8 py-3 text-sm font-bold text-white shadow disabled:opacity-50"
        >
          {placing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {placing ? "Placing..." : "Place Order"}
        </motion.button>
      </div>
    </div>
  );
}