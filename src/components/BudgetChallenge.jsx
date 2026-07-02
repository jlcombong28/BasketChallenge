import React, { useState, useMemo } from "react";
import { Lock, LogOut, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ItemCard from "@/components/ItemCard";

const FUND = 5000;

const ITEMS = [
  { id: 1, name: "Grocery Restock", category: "Urgent Need", price: 3500 },
  { id: 2, name: "Emergency Phone Repair", category: "Urgent Need", price: 2500 },
  { id: 3, name: "Wireless Earbuds Upgrade", category: "Want", price: 2000 },
  { id: 4, name: "Self-Care / Grooming Package", category: "Want", price: 2000 },
  { id: 5, name: "Dream Air Fryer", category: "Home Upgrade", price: 5000 },
];

const peso = (n) => "₱" + n.toLocaleString();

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

  const toggle = (id) => {
    if (locked) return;
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  if (locked) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-sky-50 to-white px-6 text-center">
        <CheckCircle2 className="mb-4 h-16 w-16 text-emerald-500" />
        <h2 className="text-2xl font-black text-blue-900">Bag Locked!</h2>
        <p className="mt-2 text-slate-500">
          Nice work, {name}. You spent {peso(total)} of your {peso(FUND)} fund.
        </p>
        <div className="mt-6 w-full max-w-sm space-y-2">
          {ITEMS.filter((i) => selected.includes(i.id)).map((i) => (
            <div
              key={i.id}
              className="flex justify-between rounded-xl bg-white px-4 py-3 text-sm shadow-sm ring-1 ring-sky-100"
            >
              <span className="font-medium text-slate-700">{i.name}</span>
              <span className="font-semibold text-blue-700">{peso(i.price)}</span>
            </div>
          ))}
        </div>
        <Button
          onClick={() => setLocked(false)}
          variant="outline"
          className="mt-6 rounded-xl border-sky-200"
        >
          Edit my bag
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white pb-32">
      <header className="sticky top-0 z-30 bg-blue-600 px-5 pb-6 pt-6 text-white shadow-lg shadow-blue-600/20">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-blue-100">Welcome,</p>
            <h1 className="text-2xl font-black leading-tight">{name}!</h1>
          </div>
          <button
            onClick={onExit}
            className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium"
          >
            <LogOut className="h-3.5 w-3.5" /> Exit
          </button>
        </div>

        <div className="mt-5 flex gap-3">
          <div className="flex-1 rounded-2xl bg-white/15 px-4 py-3 backdrop-blur">
            <p className="text-[11px] uppercase tracking-wide text-blue-100">
              Fund Allocated
            </p>
            <p className="text-xl font-bold">{peso(FUND)}</p>
          </div>
          <div
            className={`flex-1 rounded-2xl px-4 py-3 backdrop-blur transition ${
              overBudget ? "bg-red-500" : "bg-white/15"
            }`}
          >
            <p className="text-[11px] uppercase tracking-wide text-blue-100">
              Total in Bag
            </p>
            <p className="text-xl font-bold">{peso(total)}</p>
          </div>
        </div>
      </header>

      <main className="px-5 pt-6">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-400">
          Shopping Catalog
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {ITEMS.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              selected={selected.includes(item.id)}
              onToggle={() => toggle(item.id)}
            />
          ))}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-sky-100 bg-white/90 px-5 py-4 backdrop-blur">
        <div className="mx-auto max-w-lg">
          {overBudget && (
            <div className="mb-3 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Over budget! You need to drop some items to fit your {peso(FUND)}{" "}
                cash fund.
              </span>
            </div>
          )}
          <Button
            onClick={() => setLocked(true)}
            disabled={overBudget || total === 0}
            className="h-13 w-full rounded-xl bg-blue-600 py-6 text-base font-bold hover:bg-blue-700 disabled:opacity-40"
          >
            <Lock className="mr-2 h-5 w-5" />
            Lock My Bag
          </Button>
        </div>
      </div>
    </div>
  );
}