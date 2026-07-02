import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from "framer-motion";
import { Lock, LogOut, AlertTriangle, CheckCircle2, Trophy, RotateCcw, Flame } from "lucide-react";
import confetti from "canvas-confetti";
import ItemCard from "@/components/ItemCard";

const FUND = 5000;

const ITEMS = [
  {
    id: 1,
    name: "Monthly Grocery & Pantry Restock",
    sub: "Puregold",
    category: "Urgent Need",
    price: 3500,
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=80",
    emoji: "🛒",
  },
  {
    id: 2,
    name: "Emergency Smartphone Screen Repair",
    sub: "Local Shop",
    category: "Urgent Need",
    price: 2500,
    image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=500&q=80",
    emoji: "📱",
  },
  {
    id: 3,
    name: "Anker Soundcore P2 Mini Earbuds",
    sub: "Wireless Audio",
    category: "Want",
    price: 2500,
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80",
    emoji: "🎧",
  },
  {
    id: 4,
    name: "Gaabor 8L Large Capacity Air Fryer",
    sub: "Home Upgrade",
    category: "Home Upgrade",
    price: 2500,
    image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=500&q=80",
    emoji: "🍟",
  },
  {
    id: 5,
    name: "Royal Kludge RK61 Mechanical Keyboard",
    sub: "Gaming Gear",
    category: "Want",
    price: 2000,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80",
    emoji: "⌨️",
  },
  {
    id: 6,
    name: "Classic Premium Minimalist Leather Sneakers",
    sub: "Fashion",
    category: "Want",
    price: 2000,
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&q=80",
    emoji: "👟",
  },
  {
    id: 7,
    name: "Motorcycle Change Oil & Maintenance",
    sub: "Motolite / Shell",
    category: "Urgent Need",
    price: 1500,
    image: "https://images.unsplash.com/photo-1558981806-ec527fa55c1f?w=500&q=80",
    emoji: "🏍️",
  },
  {
    id: 8,
    name: "Xiaomi Redmi Smart Band 8",
    sub: "Wearable",
    category: "Want",
    price: 1500,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80",
    emoji: "⌚",
  },
  {
    id: 9,
    name: "Gaabor 4L Non-Stick Air Fryer",
    sub: "Home Upgrade",
    category: "Home Upgrade",
    price: 1500,
    image: "https://images.unsplash.com/photo-1626806787461-102c1b39fdd6?w=500&q=80",
    emoji: "🍟",
  },
  {
    id: 10,
    name: "Premium Dermatological Skincare Re-up Set",
    sub: "Self-Care",
    category: "Want",
    price: 1500,
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80",
    emoji: "🧴",
  },
  {
    id: 11,
    name: "Prescription Maintenance & Multivitamins",
    sub: "Mercury Drug",
    category: "Urgent Need",
    price: 1000,
    image: "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=500&q=80",
    emoji: "💊",
  },
  {
    id: 12,
    name: "Handwriting / Streaming Desk Ring Light",
    sub: "Content Setup",
    category: "Want",
    price: 1000,
    image: "https://images.unsplash.com/photo-1591696205602-2f950c417cb9?w=500&q=80",
    emoji: "💡",
  },
  {
    id: 13,
    name: "Gaabor Multi-Functional 1.8L Rice Cooker",
    sub: "Home Upgrade",
    category: "Home Upgrade",
    price: 1000,
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&q=80",
    emoji: "🍚",
  },
  {
    id: 14,
    name: "Gaabor Portable Handy Vacuum Cleaner",
    sub: "Home Upgrade",
    category: "Home Upgrade",
    price: 1000,
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=500&q=80",
    emoji: "🧹",
  },
  {
    id: 15,
    name: "Salon Makeover & Premium Grooming",
    sub: "Self-Care",
    category: "Want",
    price: 1000,
    image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=500&q=80",
    emoji: "💈",
  },
];

const peso = (n) => "₱" + n.toLocaleString();

function AnimatedNumber({ value }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => "₱" + Math.round(v).toLocaleString());
  const ref = useRef(null);

  useEffect(() => {
    const controls = animate(count, value, { duration: 0.6, ease: "easeOut" });
    const unsub = rounded.on("change", (v) => {
      if (ref.current) ref.current.textContent = v;
    });
    return () => { controls.stop(); unsub(); };
  }, [value]);

  return <span ref={ref}>₱0</span>;
}

export default function BudgetChallenge({ name, onExit }) {
  const [selected, setSelected] = useState([]);
  const [locked, setLocked] = useState(false);

  const total = useMemo(
    () =>
      ITEMS.filter((i) => selected.includes(i.id)).reduce(
        (sum, i) => sum + i.price,
        0
      ),
    [selected]
  );

  const overBudget = total > FUND;
  const progress = Math.min((total / FUND) * 100, 100);
  const itemCount = selected.length;

  const toggle = (id) => {
    if (locked) return;
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleLock = () => {
    if (overBudget || total === 0) return;
    setLocked(true);
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ["#ee4d2d", "#f59e0b", "#10b981"] });
    setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 55, origin: { x: 0 } }), 200);
    setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 55, origin: { x: 1 } }), 400);
  };

  if (locked) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-rose-50 px-6 py-10 text-center">
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 12 }}
          className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-2xl shadow-orange-500/40"
        >
          <Trophy className="h-12 w-12 text-white" />
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-black text-slate-800"
        >
          Bag Locked! 🎉
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-2 text-slate-500"
        >
          Nice work, <span className="font-bold text-orange-600">{name}</span>! You
          spent <span className="font-black text-slate-700">{peso(total)}</span> of
          your <span className="font-bold">{peso(FUND)}</span> fund.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 w-full max-w-sm space-y-2"
        >
          {ITEMS.filter((i) => selected.includes(i.id)).map((i, idx) => (
            <motion.div
              key={i.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + idx * 0.1 }}
              className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow-sm ring-1 ring-orange-100"
            >
              <span className="text-2xl">{i.emoji}</span>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-700">{i.name}</p>
                <p className="text-xs text-slate-400">{i.sub || i.category}</p>
              </div>
              <span className="font-black text-orange-600">{peso(i.price)}</span>
            </motion.div>
          ))}
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.03 }}
          onClick={() => setLocked(false)}
          className="mt-6 flex items-center gap-2 rounded-xl bg-slate-800 px-6 py-3 text-sm font-bold text-white shadow-lg"
        >
          <RotateCcw className="h-4 w-4" /> Edit my bag
        </motion.button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-36">
      {/* Game HUD Header */}
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="sticky top-0 z-30 overflow-hidden bg-gradient-to-br from-orange-500 via-rose-500 to-orange-600 px-5 pb-5 pt-5 text-white shadow-xl shadow-orange-500/30"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-lg font-black backdrop-blur"
            >
              {name.charAt(0).toUpperCase()}
            </motion.div>
            <div>
              <p className="text-[11px] font-medium text-orange-100">Welcome back,</p>
              <h1 className="text-lg font-black leading-tight">{name}!</h1>
            </div>
          </div>
          <button
            onClick={onExit}
            className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur"
          >
            <LogOut className="h-3.5 w-3.5" /> Exit
          </button>
        </div>

        {/* Stat cards */}
        <div className="mt-4 flex gap-3">
          <div className="flex-1 rounded-2xl bg-white/15 px-4 py-2.5 backdrop-blur">
            <p className="text-[10px] font-bold uppercase tracking-wide text-orange-100">
              💰 Fund Allocated
            </p>
            <p className="text-lg font-black">{peso(FUND)}</p>
          </div>
          <motion.div
            animate={overBudget ? { x: [-3, 3, -3, 3, 0] } : {}}
            transition={{ repeat: overBudget ? Infinity : 0, duration: 0.4 }}
            className={`flex-1 rounded-2xl px-4 py-2.5 backdrop-blur ${
              overBudget ? "bg-red-600" : "bg-white/15"
            }`}
          >
            <p className="text-[10px] font-bold uppercase tracking-wide text-orange-100">
              🛍️ Total in Bag
            </p>
            <p className="text-lg font-black">
              <AnimatedNumber value={total} />
            </p>
          </motion.div>
        </div>

        {/* Budget progress bar */}
        <div className="mt-3">
          <div className="flex justify-between text-[11px] font-bold text-orange-100">
            <span>Budget used</span>
            <span>{itemCount} item{itemCount !== 1 ? "s" : ""} · {Math.round(progress)}%</span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/20">
            <motion.div
              className={`h-full rounded-full ${overBudget ? "bg-red-300" : "bg-white"}`}
              animate={{ width: `${progress}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </div>
        </div>
      </motion.header>

      {/* Catalog */}
      <main className="px-4 pt-5">
        <div className="mb-3 flex items-center gap-2">
          <Flame className="h-4 w-4 text-orange-500" />
          <h2 className="text-sm font-black uppercase tracking-wide text-slate-500">
            Hot Deals · Shopping Catalog
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2">
          <AnimatePresence>
            {ITEMS.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                selected={selected.includes(item.id)}
                onToggle={() => toggle(item.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      </main>

      {/* Sticky action bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-orange-100 bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur">
        <div className="mx-auto max-w-lg">
          <AnimatePresence>
            {overBudget && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-2 flex items-start gap-2 overflow-hidden rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Over budget! Drop some items to fit your {peso(FUND)} cash fund.
                </span>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={!(overBudget || total === 0) ? { scale: 1.02 } : {}}
            onClick={handleLock}
            disabled={overBudget || total === 0}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-base font-black text-white shadow-lg shadow-orange-500/30 transition disabled:opacity-40 disabled:shadow-none"
          >
            <Lock className="h-5 w-5" />
            {total === 0 ? "Add items to lock" : `Lock My Bag · ${peso(total)}`}
          </motion.button>
        </div>
      </div>

      {/* Floating cart badge */}
      <AnimatePresence>
        {itemCount > 0 && !locked && (
          <motion.div
            initial={{ scale: 0, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, y: 20 }}
            className="fixed bottom-24 right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-2xl"
          >
            <span className="text-2xl">🛍️</span>
            <motion.span
              key={itemCount}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-xs font-black"
            >
              {itemCount}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}