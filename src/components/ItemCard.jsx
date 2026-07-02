import React from "react";
import { Plus, Check } from "lucide-react";

const CATEGORY_STYLES = {
  "Urgent Need": "bg-red-50 text-red-600",
  Want: "bg-amber-50 text-amber-600",
  "Home Upgrade": "bg-violet-50 text-violet-600",
};

const peso = (n) => "₱" + n.toLocaleString();

export default function ItemCard({ item, selected, onToggle }) {
  return (
    <div
      className={`flex flex-col justify-between rounded-2xl bg-white p-4 shadow-sm ring-1 transition ${
        selected ? "ring-2 ring-blue-500" : "ring-sky-100"
      }`}
    >
      <div>
        <span
          className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            CATEGORY_STYLES[item.category] || "bg-slate-100 text-slate-600"
          }`}
        >
          {item.category}
        </span>
        <h3 className="mt-2 text-base font-bold text-slate-800">{item.name}</h3>
        <p className="mt-1 text-lg font-black text-blue-700">{peso(item.price)}</p>
      </div>
      <button
        onClick={onToggle}
        className={`mt-4 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold transition active:scale-95 ${
          selected
            ? "bg-blue-600 text-white hover:bg-blue-700"
            : "bg-sky-50 text-blue-700 hover:bg-sky-100"
        }`}
      >
        {selected ? (
          <>
            <Check className="h-4 w-4" /> In Bag — Remove
          </>
        ) : (
          <>
            <Plus className="h-4 w-4" /> Add to Bag
          </>
        )}
      </button>
    </div>
  );
}