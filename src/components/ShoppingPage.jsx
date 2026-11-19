import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ShoppingCart, LogOut, Loader2, Wallet, Ticket, AlertTriangle, X, Lock, Home } from "lucide-react";
import ItemCard from "@/components/ItemCard";
import PromoBanner from "@/components/PromoBanner";
import CartDrawer from "@/components/CartDrawer";
import { base44 } from "@/api/base44Client";
import { calcDiscount, calcAllItemDiscounts, calcItemDiscount, promoLabel } from "@/lib/promoUtils";

const peso = (n) => "₱" + n.toLocaleString();

const SORTS = ["Relevance", "Latest", "Top Sales", "Price"];

export default function ShoppingPage({ name, onExit, onCheckout, quantities, setQuantities, budget = 5000 }) {
  const [items, setItems] = useState([]);
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Relevance");
  const [collectedPromo, setCollectedPromo] = useState(null);
  const [dismissedOver, setDismissedOver] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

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

  // Split promotions: cart-wide (collectible) vs per-item (auto-applied)
  const cartPromos = useMemo(() => promos.filter(p => !p.item_id), [promos]);
  const itemPromos = useMemo(() => promos.filter(p => p.item_id), [promos]);
  const itemPromoMap = useMemo(() => {
    const m = {};
    itemPromos.forEach(p => { m[p.item_id] = p; });
    return m;
  }, [itemPromos]);

  // Expand quantities into a flat list of items (with repeats for qty)
  const selectedItems = useMemo(() => {
    const out = [];
    items.forEach(i => {
      const q = quantities[i.id] || 0;
      for (let k = 0; k < q; k++) out.push(i);
    });
    return out;
  }, [items, quantities]);

  const itemCount = useMemo(
    () => Object.values(quantities).reduce((s, q) => s + q, 0),
    [quantities]
  );

  const subtotal = selectedItems.reduce((s, i) => s + i.price, 0);
  const itemDiscount = calcAllItemDiscounts(selectedItems, itemPromoMap);
  const cartDiscount = collectedPromo ? calcDiscount(subtotal, collectedPromo, selectedItems) : 0;
  const totalDiscount = itemDiscount + cartDiscount;
  const total = subtotal - totalDiscount;
  const remaining = budget - total;
  const overBudget = total > budget;
  const progress = Math.min((total / budget) * 100, 100);

  // Price of one more unit of an item (after its own item promo)
  const unitPriceOf = (item) => {
    const promo = itemPromoMap[item.id];
    return item.price - (promo ? calcItemDiscount(item.price, 1, promo) : 0);
  };

  // Items that no longer fit in the remaining budget
  const canAfford = (item) => total + unitPriceOf(item) <= budget;

  const NEED_PRIORITY = { "Urgent Need": 0, "Home Upgrade": 1, Want: 2 };

  const displayItems = useMemo(() => {
    const rows = filtered.map((item) => ({ item, locked: !canAfford(item) }));
    rows.sort((a, b) => {
      if (a.locked !== b.locked) return a.locked ? 1 : -1;
      if (!a.locked && sort === "Relevance") {
        const pa = NEED_PRIORITY[a.item.category] ?? 3;
        const pb = NEED_PRIORITY[b.item.category] ?? 3;
        if (pa !== pb) return pa - pb;
        return (a.item.sort_order || 0) - (b.item.sort_order || 0);
      }
      return 0;
    });
    return rows;
  }, [filtered, sort, total, budget, itemPromoMap]);

  const lockedCount = displayItems.filter((r) => r.locked).length;

  // Reset dismissal when back under budget
  useEffect(() => {
    if (!overBudget) setDismissedOver(false);
  }, [overBudget]);

  const increment = (id) => setQuantities(q => ({ ...q, [id]: (q[id] || 0) + 1 }));
  const decrement = (id) => setQuantities(q => {
    const next = (q[id] || 0) - 1;
    const copy = { ...q };
    if (next <= 0) delete copy[id]; else copy[id] = next;
    return copy;
  });
  const removeItem = (id) => setQuantities(q => {
    const copy = { ...q };
    delete copy[id];
    return copy;
  });

  // Cart lines for the review drawer
  const cartLines = useMemo(
    () => items.filter(i => (quantities[i.id] || 0) > 0).map(i => ({ item: i, qty: quantities[i.id] })),
    [items, quantities]
  );

  const canCheckout = selectedItems.length > 0 && !overBudget;
  const goCheckout = () => {
    if (!canCheckout) return;
    setCartOpen(false);
    onCheckout(selectedItems, collectedPromo, itemPromos);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-40">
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
          <button onClick={() => setCartOpen(true)} className="relative" aria-label="Review basket">
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-orange-500">
                {itemCount}
              </span>
            )}
          </button>
        </div>

        <p className="mt-2 text-sm font-medium">Hi, {name}! 👋 Welcome to Basket Mall</p>

        {/* Remaining budget — prominent */}
        <div className="mt-2 rounded-lg bg-white/15 px-3 py-2 backdrop-blur">
          <div className="flex items-center justify-between text-[11px] font-medium">
            <span className="flex items-center gap-1"><Wallet className="h-3 w-3" /> Remaining Budget</span>
            <span className={`text-sm font-black ${remaining < 0 ? "text-red-200" : "text-white"}`}>
              {remaining < 0 ? `−${peso(Math.abs(remaining))}` : peso(remaining)}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[10px] text-white/70">
            <span>Spent {peso(total)}</span>
            <span>Fund {peso(budget)}</span>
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
        items={items}
      />

      {/* Budget-fit hint */}
      {lockedCount > 0 && (
        <div className="mx-auto max-w-6xl px-2 pt-2">
          <div className="flex items-center gap-2 rounded-lg bg-slate-200/80 px-3 py-1.5 text-[11px] font-medium text-slate-600">
            <Lock className="h-3 w-3 shrink-0" />
            <span>
              {lockedCount} item{lockedCount !== 1 ? "s" : ""} won&apos;t fit your {peso(remaining)} left — greyed out at the end. Needs that fit come first.
            </span>
          </div>
        </div>
      )}

      {/* Sort tabs */}
      <div className="mx-auto flex max-w-6xl items-center gap-0 border-b border-slate-200 bg-white px-2 text-xs">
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
      <main className="mx-auto grid max-w-6xl grid-cols-2 gap-1.5 p-1.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {displayItems.map(({ item, locked }, idx) => (
          <ItemCard
            key={item.id}
            item={item}
            index={idx}
            qty={quantities[item.id] || 0}
            locked={locked}
            affordable={!locked}
            onIncrement={() => { if (!locked) increment(item.id); }}
            onDecrement={() => decrement(item.id)}
            itemPromo={itemPromoMap[item.id]}
          />
        ))}
      </main>

      {/* Back to home */}
      <div className="mx-auto max-w-6xl px-3 pb-4 pt-2">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={onExit}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-orange-500 bg-white py-3 text-sm font-bold text-orange-500 shadow-sm"
        >
          <Home className="h-4 w-4" /> Back to Home
        </motion.button>
      </div>

      {/* Over-budget popup reminder */}
      <AnimatePresence>
        {overBudget && !dismissedOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.7, y: 40, rotate: -3 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.7, y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 18 }}
              className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white p-6 text-center shadow-2xl"
            >
              {/* shake glow */}
              <motion.div
                animate={{ rotate: [0, -6, 6, -6, 0] }}
                transition={{ repeat: Infinity, duration: 0.6 }}
                className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-red-100"
              >
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </motion.div>
              <h3 className="text-lg font-black text-slate-800">Over Budget!</h3>
              <p className="mt-1 text-sm text-slate-500">
                You've spent <span className="font-bold text-red-500">{peso(total)}</span> but your budget is only <span className="font-bold text-slate-700">{peso(budget)}</span>.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                You're over by {peso(Math.abs(remaining))}. Remove some items to check out.
              </p>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setDismissedOver(true)}
                className="mt-4 w-full rounded-xl bg-red-500 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/30"
              >
                Got it
              </motion.button>
              <button
                onClick={() => setDismissedOver(true)}
                className="absolute right-4 top-4 rounded-full bg-slate-100 p-1.5 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom checkout bar */}
      <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-6xl -translate-x-1/2 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        {totalDiscount > 0 && (
          <div className="mb-1.5 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-1.5 text-xs">
            <span className="flex items-center gap-1 font-bold text-emerald-600">
              <Ticket className="h-3 w-3" /> {itemDiscount > 0 && cartDiscount > 0 ? "Item + cart promos" : itemDiscount > 0 ? "Item promos" : promoLabel(collectedPromo)} applied
            </span>
            <span className="font-bold text-emerald-600">−{peso(totalDiscount)}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400">{itemCount} item{itemCount !== 1 ? "s" : ""} · {peso(total)}</p>
            <p className={`text-lg font-bold ${overBudget ? "text-red-500" : "text-orange-500"}`}>
              {overBudget ? `Over by ${peso(Math.abs(remaining))}` : `${peso(remaining)} left`}
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => selectedItems.length > 0 && !overBudget && onCheckout(selectedItems, collectedPromo, itemPromos)}
            disabled={selectedItems.length === 0 || overBudget}
            className="rounded-md bg-orange-500 px-8 py-3 text-sm font-bold text-white shadow disabled:opacity-40"
          >
            Check Out
          </motion.button>
        </div>
      </div>

      {/* Basket review drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lines={cartLines}
        itemPromoMap={itemPromoMap}
        onIncrement={increment}
        onDecrement={decrement}
        onRemove={removeItem}
        subtotal={subtotal}
        total={total}
        totalDiscount={totalDiscount}
        remaining={remaining}
        overBudget={overBudget}
        itemCount={itemCount}
        onCheckout={goCheckout}
      />
    </div>
  );
}