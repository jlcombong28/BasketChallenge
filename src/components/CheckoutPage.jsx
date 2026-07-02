import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Wallet, Loader2, Tag, Truck, Ticket } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { calcDiscount, promoLabel } from "@/lib/promoUtils";

const FUND = 5000;
const peso = (n) => "₱" + n.toLocaleString();

export default function CheckoutPage({ name, items, promotion, onBack, onPlaceOrder }) {
  const [placing, setPlacing] = useState(false);
  const subtotal = items.reduce((s, i) => s + i.price, 0);
  const discount = calcDiscount(subtotal, promotion, items);
  const total = subtotal - discount;
  const remaining = FUND - total;

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      await base44.entities.ChallengeResult.create({
        user_name: name,
        total_spent: total,
        item_count: items.length,
        items_json: JSON.stringify(items.map(i => ({ name: i.name, price: i.price, category: i.category, sub: i.sub }))),
        locked: true,
      });
    } catch (e) { /* training sim */ }
    setPlacing(false);
    onPlaceOrder();
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <button onClick={onBack} className="text-slate-600">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-base font-bold text-slate-800">Checkout</h1>
      </header>

      <div className="space-y-2 p-3">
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
            {items.map((item, idx) => (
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
                  <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                    {item.category}
                  </span>
                </div>
                <p className="text-sm font-bold text-orange-500">{peso(item.price)}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Voucher applied */}
        {promotion && (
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
            <p className="text-sm font-black text-emerald-600">−{peso(discount)}</p>
          </motion.div>
        )}

        {/* Payment method */}
        <div className="flex items-center gap-3 rounded-lg bg-white p-3">
          <Wallet className="h-5 w-5 text-orange-500" />
          <div className="flex-1">
            <p className="text-sm font-bold text-slate-800">Budget Fund</p>
            <p className="text-xs text-slate-400">Allocated: {peso(FUND)} · Remaining after: {peso(remaining)}</p>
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
            <div className="flex justify-between text-slate-500">
              <span className="flex items-center gap-1"><Truck className="h-3.5 w-3.5" /> Shipping Fee</span>
              <span className="text-emerald-500">FREE</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span className="flex items-center gap-1"><Tag className="h-3.5 w-3.5" /> Voucher Discount</span>
              <span className="font-bold text-emerald-500">{discount > 0 ? `−${peso(discount)}` : "₱0"}</span>
            </div>
            <div className="mt-1 flex justify-between border-t border-slate-100 pt-1.5 font-bold text-slate-800">
              <span>Total Payment</span>
              <span className="text-orange-500">{peso(total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom place order bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <div>
          <p className="text-[11px] text-slate-400">Total</p>
          {discount > 0 ? (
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