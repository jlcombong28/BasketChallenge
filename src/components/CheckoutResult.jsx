import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Download, Loader2, Wallet, Package } from "lucide-react";
import confetti from "canvas-confetti";
import html2canvas from "html2canvas";
import { calcDiscount, calcAllItemDiscounts, promoLabel } from "@/lib/promoUtils";

const FUND = 5000;
const peso = (n) => "₱" + n.toLocaleString();

export default function CheckoutResult({ name, items, promotion, itemPromos }) {
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef(null);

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
  const remaining = FUND - total;
  const usedPct = Math.round((total / FUND) * 100);

  useEffect(() => {
    confetti({
      particleCount: 120, spread: 80, origin: { y: 0.5 },
      colors: ["#ee4d2d", "#f59e0b", "#10b981", "#f97316"],
    });
    setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0 } }), 200);
    setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1 } }), 400);
  }, []);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      // Preload all images as data URLs so html2canvas can render them without CORS issues
      const imgs = Array.from(cardRef.current.querySelectorAll("img"));
      await Promise.all(imgs.map(async (img) => {
        if (img.src.startsWith("data:")) return;
        try {
          const resp = await fetch(img.src, { mode: "cors" });
          const blob = await resp.blob();
          const dataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
          });
          img.setAttribute("src", dataUrl);
        } catch (e) { /* skip on failure */ }
      }));

      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#f1f5f9",
        scale: 2,
        useCORS: true,
        allowTaint: true,
      });
      const link = document.createElement("a");
      link.download = `base44-budget-${name.replace(/\s+/g, "-").toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (e) {
      /* ignore */
    }
    setDownloading(false);
  };

  const displayName = name || "Shopper";

  return (
    <div className="min-h-screen bg-slate-100 pb-24">
      <div ref={cardRef} className="bg-slate-100">
        {/* Header — user's basket */}
        <div className="mx-auto max-w-3xl bg-gradient-to-br from-emerald-500 to-emerald-600 px-5 pt-8 pb-6 text-center text-white">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 12 }}
            className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur"
          >
            <CheckCircle2 className="h-9 w-9 text-white" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl font-black uppercase"
          >
            {displayName}'s Shopping Basket
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-1 text-sm text-emerald-50"
          >
            {items.length} item{items.length !== 1 ? "s" : ""} · Total Spent {peso(total)}
          </motion.p>
        </div>

        <div className="mx-auto max-w-3xl space-y-2 p-3">
          {/* Total savings */}
          {totalDiscount > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-3 rounded-lg bg-gradient-to-r from-emerald-50 to-green-50 p-3 ring-1 ring-emerald-200"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white text-sm font-black">
                ₱
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-emerald-700">You saved {peso(totalDiscount)}!</p>
                <p className="text-xs text-emerald-600">
                  {itemDiscount > 0 && cartDiscount > 0 ? "Item promos + cart voucher" : itemDiscount > 0 ? "Per-item promotions" : promoLabel(promotion)}
                </p>
              </div>
            </motion.div>
          )}

          {/* Budget breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="rounded-lg bg-white p-4"
          >
            <div className="mb-2 flex items-center gap-2">
              <Wallet className="h-4 w-4 text-orange-500" />
              <p className="text-sm font-bold text-slate-700">Budget Breakdown</p>
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Total Budget</span>
                <span className="font-medium text-slate-700">{peso(FUND)}</span>
              </div>
              {totalDiscount > 0 && (
                <>
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span className="text-slate-400 line-through">{peso(subtotal)}</span>
                  </div>
                  {itemDiscount > 0 && (
                    <div className="flex justify-between text-orange-600">
                      <span className="flex items-center gap-1"><Package className="h-3.5 w-3.5" /> Item Discounts</span>
                      <span className="font-bold">−{peso(itemDiscount)}</span>
                    </div>
                  )}
                  {cartDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Cart Voucher</span>
                      <span className="font-bold">−{peso(cartDiscount)}</span>
                    </div>
                  )}
                </>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Amount Spent</span>
                <span className="font-bold text-orange-500">{peso(total)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-1.5 font-bold text-slate-800">
                <span>Remaining Balance</span>
                <span className="text-emerald-500">{peso(remaining)}</span>
              </div>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-orange-500"
                style={{ width: `${Math.min(usedPct, 100)}%` }}
              />
            </div>
            <p className="mt-1 text-right text-[10px] text-slate-400">{usedPct}% of budget used</p>
          </motion.div>

          {/* Items purchased */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="rounded-lg bg-white p-4"
          >
            <p className="mb-2 text-sm font-bold text-slate-700">
              Items Purchased ({items.length})
            </p>
            <div className="space-y-2">
              {items.map((item, idx) => {
                const promo = itemPromoMap[item.id];
                const unitDiscount = promo ? calcAllItemDiscounts([item], itemPromoMap) : 0;
                return (
                  <div
                    key={idx}
                    className="flex gap-3 border-b border-slate-100 pb-2 last:border-0"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-slate-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        crossOrigin="anonymous"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="line-clamp-2 text-sm font-medium text-slate-700">{item.name}</p>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-400">{item.category}</span>
                        {promo && (
                          <span className="flex items-center gap-0.5 rounded bg-orange-100 px-1.5 py-0.5 text-[9px] font-bold text-orange-600">
                            <Package className="h-2.5 w-2.5" /> {promoLabel(promo)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      {unitDiscount > 0 && (
                        <p className="text-[9px] text-slate-400 line-through">{peso(item.price)}</p>
                      )}
                      <p className="text-sm font-bold text-orange-500">{peso(item.price - unitDiscount)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Download button */}
      <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-3xl -translate-x-1/2 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={handleDownload}
          disabled={downloading}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-orange-500 py-3 text-sm font-bold text-white shadow disabled:opacity-50"
        >
          {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {downloading ? "Saving..." : "Download Results"}
        </motion.button>
      </div>
    </div>
  );
}