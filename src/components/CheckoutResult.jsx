import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Download, Loader2, Package, ShoppingBasket, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";
import html2canvas from "html2canvas";
import { calcDiscount, calcAllItemDiscounts, promoLabel } from "@/lib/promoUtils";
import { playVictorySound } from "@/lib/playVictorySound";
import VictoryToast from "@/components/VictoryToast";

const peso = (n) => "₱" + n.toLocaleString();

export default function CheckoutResult({ name, items, promotion, itemPromos, budget = 5000 }) {
  const [downloading, setDownloading] = useState(false);
  const [imgDataUrls, setImgDataUrls] = useState({});
  const [failedImgs, setFailedImgs] = useState({});
  const [showVictory, setShowVictory] = useState(true);
  const captureRef = useRef(null);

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
  const usedPct = Math.round((total / budget) * 100);

  const displayName = name || "Shopper";

  // Preload all item images as data URLs (for reliable html2canvas capture)
  useEffect(() => {
    let cancelled = false;
    const uniqueUrls = [...new Set(items.map(i => i.image).filter(Boolean))];
    Promise.all(uniqueUrls.map(async (url) => {
      try {
        const resp = await fetch(url, { mode: "cors" });
        const blob = await resp.blob();
        const dataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
        return [url, dataUrl];
      } catch (e) {
        return [url, null];
      }
    })).then((pairs) => {
      if (cancelled) return;
      const map = {};
      pairs.forEach(([url, dataUrl]) => { if (dataUrl) map[url] = dataUrl; });
      setImgDataUrls(map);
    });
    return () => { cancelled = true; };
  }, [items]);

  useEffect(() => {
    confetti({
      particleCount: 120, spread: 80, origin: { y: 0.5 },
      colors: ["#3b82f6", "#84cc16", "#22c55e", "#a3e635"],
    });
    setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0 } }), 200);
    setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1 } }), 400);
    playVictorySound();
    const hideTimer = setTimeout(() => setShowVictory(false), 3200);
    return () => clearTimeout(hideTimer);
  }, []);

  const handleDownload = useCallback(async () => {
    if (!captureRef.current) return;
    setDownloading(true);
    try {
      // Wait a tick for any pending renders
      await new Promise(r => setTimeout(r, 100));
      const canvas = await html2canvas(captureRef.current, {
        backgroundColor: "#1e3a8a",
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
      });
      const link = document.createElement("a");
      link.download = `basket-challenge-${displayName.replace(/\s+/g, "-").toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (e) {
      /* ignore */
    }
    setDownloading(false);
  }, [displayName]);

  const resolvedImg = (item) => imgDataUrls[item.image] || item.image;
  const showEmoji = (item) => !item.image || failedImgs[item.image] || (!imgDataUrls[item.image] && !item.emoji);

  return (
    <div className="min-h-screen bg-slate-100 pb-24">
      <VictoryToast show={showVictory} />
      {/* ===== LIVE ANIMATED SCREEN ===== */}
      <div className="bg-slate-100">
        {/* Header — branded blue with lime accents */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-800 px-5 pt-8 pb-6 text-center text-white">
          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 12 }}
            className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-lime-400 shadow-[0_0_20px_rgba(163,230,53,0.6)]"
          >
            <ShoppingBasket className="h-9 w-9 text-blue-900" />
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] font-bold uppercase tracking-[0.2em] text-lime-300"
          >
            Basket Shopping Challenge
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-1 text-2xl font-black uppercase"
          >
            {displayName}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-1 text-sm text-blue-100"
          >
            {items.length} item{items.length !== 1 ? "s" : ""} in basket · {peso(total)} spent
          </motion.p>

          {/* Decorative sparkles */}
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute right-4 top-4"
          >
            <Sparkles className="h-4 w-4 text-lime-300" />
          </motion.div>
        </div>

        {/* Basket visualization — items dropping in */}
        <div className="bg-gradient-to-b from-blue-50 to-slate-100 px-3 py-4">
          <div className="relative mx-auto max-w-3xl">
            {/* Items grid — animated drop-in */}
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {items.map((item, idx) => {
                const promo = itemPromoMap[item.id];
                const unitDiscount = promo ? calcAllItemDiscounts([item], itemPromoMap) : 0;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: -60, rotate: -15 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{
                      delay: 0.4 + idx * 0.12,
                      type: "spring",
                      stiffness: 180,
                      damping: 12,
                    }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    className="relative overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-slate-100"
                  >
                    <div className="relative aspect-square overflow-hidden bg-slate-100">
                      {showEmoji(item) ? (
                        <div className="flex h-full w-full items-center justify-center text-3xl">
                          {item.emoji || "📦"}
                        </div>
                      ) : (
                        <img
                          src={resolvedImg(item)}
                          alt={item.name}
                          onError={() => setFailedImgs(prev => ({ ...prev, [item.image]: true }))}
                          className="h-full w-full object-cover"
                        />
                      )}
                      {promo && (
                        <span className="absolute left-0 top-0 bg-lime-400 px-1.5 py-0.5 text-[8px] font-black text-blue-900">
                          {promoLabel(promo)}
                        </span>
                      )}
                    </div>
                    <div className="p-1.5">
                      <p className="line-clamp-2 text-[9px] font-semibold leading-tight text-slate-600 min-h-[1.6rem]">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[10px] font-black text-blue-600">
                        {peso(item.price - unitDiscount)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Summary bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + items.length * 0.12 + 0.2 }}
              className="mt-4 rounded-xl bg-blue-700 p-4 text-white shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-blue-200">Total Spent</p>
                  <p className="text-2xl font-black text-lime-300">{peso(total)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wide text-blue-200">Remaining</p>
                  <p className="text-xl font-black">{peso(remaining)}</p>
                </div>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-blue-900">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(usedPct, 100)}%` }}
                  transition={{ delay: 0.4 + items.length * 0.12 + 0.4, duration: 0.6 }}
                  className="h-full rounded-full bg-lime-400"
                />
              </div>
              <p className="mt-1 text-right text-[10px] text-blue-200">{usedPct}% of {peso(budget)} budget</p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* ===== HIDDEN CAPTURE CARD (for download) ===== */}
      <div
        style={{ position: "fixed", left: "-9999px", top: 0, width: "480px" }}
        aria-hidden="true"
      >
        <div
          ref={captureRef}
          className="bg-gradient-to-br from-blue-600 to-blue-800 text-white"
          style={{ width: "480px", padding: "24px" }}
        >
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "16px" }}>
            <p style={{ fontSize: "10px", fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: "#bef264" }}>
              Basket Shopping Challenge
            </p>
            <p style={{ fontSize: "28px", fontWeight: 900, textTransform: "uppercase", marginTop: "4px", lineHeight: 1.1 }}>
              {displayName}
            </p>
            <p style={{ fontSize: "12px", color: "#bfdbfe", marginTop: "4px" }}>
              {items.length} item{items.length !== 1 ? "s" : ""} in basket
            </p>
          </div>

          {/* Items grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", marginBottom: "16px" }}>
            {items.map((item, idx) => {
              const promo = itemPromoMap[item.id];
              const unitDiscount = promo ? calcAllItemDiscounts([item], itemPromoMap) : 0;
              const src = imgDataUrls[item.image] || item.image;
              return (
                <div key={idx} style={{ background: "#fff", borderRadius: "8px", overflow: "hidden", color: "#1e293b" }}>
                  <div style={{ height: "80px", background: "#f1f5f9", position: "relative", overflow: "hidden" }}>
                    {src && !failedImgs[item.image] ? (
                      <img src={src} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    ) : (
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "28px" }}>
                        {item.emoji || "📦"}
                      </div>
                    )}
                    {promo && (
                      <span style={{ position: "absolute", left: 0, top: 0, background: "#a3e635", fontSize: "8px", fontWeight: 900, color: "#1e3a8a", padding: "2px 4px" }}>
                        {promoLabel(promo)}
                      </span>
                    )}
                  </div>
                  <div style={{ padding: "4px" }}>
                    <p style={{ fontSize: "9px", fontWeight: 600, lineHeight: 1.2, color: "#475569", minHeight: "22px", overflow: "hidden" }}>
                      {item.name}
                    </p>
                    <p style={{ fontSize: "11px", fontWeight: 900, color: "#2563eb", marginTop: "2px" }}>
                      {peso(item.price - unitDiscount)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: "8px", padding: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <div>
                <p style={{ fontSize: "9px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#bfdbfe" }}>Total Spent</p>
                <p style={{ fontSize: "24px", fontWeight: 900, color: "#bef264" }}>{peso(total)}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: "9px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#bfdbfe" }}>Remaining</p>
                <p style={{ fontSize: "18px", fontWeight: 900 }}>{peso(remaining)}</p>
              </div>
            </div>
            <div style={{ height: "8px", background: "#1e3a8a", borderRadius: "999px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(usedPct, 100)}%`, height: "100%", background: "#a3e635" }} />
            </div>
            <p style={{ fontSize: "9px", textAlign: "right", color: "#bfdbfe", marginTop: "4px" }}>
              {usedPct}% of {peso(budget)} budget used
            </p>
          </div>
        </div>
      </div>

      {/* Download button */}
      <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-3xl -translate-x-1/2 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={handleDownload}
          disabled={downloading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-sm font-bold text-white shadow-lg disabled:opacity-50"
        >
          {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {downloading ? "Saving..." : "Download Basket Image"}
        </motion.button>
      </div>
    </div>
  );
}