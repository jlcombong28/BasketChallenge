import React, { useState } from "react";
import { motion } from "framer-motion";
import { Wallet, Save, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { saveBudget, peso } from "@/lib/budget";

export default function BudgetManager({ budget, onSaved }) {
  const [value, setValue] = useState(String(budget || 5000));
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    const num = Number(value);
    if (!num || num <= 0) {
      toast({ title: "Enter a valid amount", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await saveBudget(num);
      toast({ title: "Budget updated ✅", description: `Players now start with ${peso(num)}.` });
      if (onSaved) onSaved(num);
    } catch (err) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    }
    setSaving(false);
  };

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100">
          <Wallet className="h-4 w-4 text-blue-600" />
        </div>
        <div>
          <p className="text-sm font-black text-slate-800">Budget Limit</p>
          <p className="text-[11px] text-slate-400">Starting fund for every player</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="text-lg font-black text-slate-400">₱</span>
        <Input
          type="number"
          min={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-12 text-lg font-bold"
        />
      </div>

      <div className="mt-2 flex gap-2">
        {[3000, 5000, 8000, 10000].map((preset) => (
          <button
            key={preset}
            onClick={() => setValue(String(preset))}
            className="flex-1 rounded-lg bg-slate-100 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-200"
          >
            {peso(preset)}
          </button>
        ))}
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleSave}
        disabled={saving}
        className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-black text-white disabled:opacity-40"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save Budget
      </motion.button>

      <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
        The new limit applies to every screen: the intro, the shop, checkout and the final result.
      </p>
    </div>
  );
}