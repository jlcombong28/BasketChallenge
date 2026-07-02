import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, ShoppingCart, LogOut, Loader2, Wallet, Ticket } from "lucide-react";
import ItemCard from "@/components/ItemCard";
import PromoBanner from "@/components/PromoBanner";
import { base44 } from "@/api/base44Client";
import { calcDiscount, promoLabel } from "@/lib/promoUtils";

const FUND = 5000;
const peso = (n) => "₱" + n.toLocaleString();

const SORTS = ["Relevance", "Latest", "Top Sales", "Price"];

export default function ShoppingPage({ name, onExit, onCheckout }) {
  const [items, setItems] = useState([]);
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Relevance");
  const [collectedPromo, setCollectedPromo] = useState(null);

  useEffect(() => {
    Promise.all([
      base44.entities.ChallengeItem.list('sort_order', 100),
      base44.entities.Promotion.list('sort_order', 100).then(all => all.filter(p => p.active)),
    ]).then(([itemList, promoList]) => {
      setItems(itemList);
      setPromos(promoList);
    }).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = items;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(i => i.name.toLowerCase().includes(q) || (i.sub || "").toLowerCase().includes(q));
    }
    if (sort === "Price") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "Top Sales") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [items, search, sort]);

  const selectedItems = useMemo(
    () => items.filter(i => selected.includes(i.id)),
    [items, selected]
  );
  const subtotal = selectedItems.reduce((s, i) => s + i.price, 0);
  const discount = calcDiscount(subtotal, collectedPromo, selectedItems);
  const total = subtotal - discount;
  const overBudget = total > FUND;
  const progress = Math.min((total / FUND) * 100, 100);

  const toggle = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-20">
      {/* Shopee-style header */}
      <header className="sticky top-0 z-30 bg-orange-500 px-4 pt-4 pb-3 text-white shadow-md">
        <div className="flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-md bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="What are you looking for?"
              className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <button onClick={onExit} className="flex items-center gap-1 text-xs font-medium text-white/90">
            <LogOut className="h-4 w-4" />
          </button>
          <div className="relative">
            <ShoppingCart className="h-5 w-5" />
            {selected.length > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-orange-500">
                {selected.length}
              </span>
            )}
          </div>
        </div>

        <p className="mt-2 text-sm font-medium">Hi, {name}! 👋 Welcome to Base 44 Mall</p>

        {/* Budget bar */}
        <div className="mt-2 rounded-lg bg-white/15 px-3 py-2 backdrop-blur">
          <div className="flex items-center justify-between text-[11px] font-medium">
            <span className="flex items-center gap-1"><Wallet className="h-3 w-3" /> Budget Fund</span>
            <span>{peso(total)} / {peso(FUND)}</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/25">
            <motion.div
              className={`h-full rounded-full ${overBudget ? "bg-red-300" : "bg-white"}`}
              animate={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      {/* Animated promo banners */}
      <PromoBanner
        promotions={promos}
        collectedPromo={collectedPromo}
        onCollect={setCollectedPromo}
      />

      {/* Sort tabs */}
      <div className="flex items-center gap-0 border-b border-slate-200 bg-white px-2 text-xs">
        {SORTS.map(s => (
          <button
            key={s}
            onClick={() => setSort(s)}
            className={`flex-1 py-2.5 font-medium ${sort === s ? "text-orange-500 border-b-2 border-orange-500" : "text-slate-500"}`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Product grid */}
      <main className="grid grid-cols-2 gap-1.5 p-1.5">
        {filtered.map((item, idx) => (
          <ItemCard
            key={item.id}
            item={item}
            index={idx}
            selected={selected.includes(item.id)}
            onToggle={() => toggle(item.id)}
          />
        ))}
      </main>

      {/* Bottom checkout bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        {collectedPromo && discount > 0 && (
          <div className="mb-1.5 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-1.5 text-xs">
            <span className="flex items-center gap-1 font-bold text-emerald-600">
              <Ticket className="h-3 w-3" /> {promoLabel(collectedPromo)} applied
            </span>
            <span className="font-bold text-emerald-600">−{peso(discount)}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400">Total ({selected.length} item{selected.length !== 1 ? "s" : ""})</p>
            {discount > 0 ? (
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-400 line-through">{peso(subtotal)}</span>
                <p className={`text-lg font-bold ${overBudget ? "text-red-500" : "text-orange-500"}`}>{peso(total)}</p>
              </div>
            ) : (
              <p className={`text-lg font-bold ${overBudget ? "text-red-500" : "text-orange-500"}`}>{peso(total)}</p>
            )}
          </div>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => selectedItems.length > 0 && !overBudget && onCheckout(selectedItems, collectedPromo)}
            disabled={selectedItems.length === 0 || overBudget}
            className="rounded-md bg-orange-500 px-8 py-3 text-sm font-bold text-white shadow disabled:opacity-40"
          >
            Check Out
          </motion.button>
        </div>
      </div>
    </div>
  );
}