import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Loader2, Save, Table2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";

const CATEGORIES = ["Urgent Need", "Want", "Home Upgrade"];

let seq = 0;
const blankRow = () => ({ key: ++seq, name: "", sub: "", category: "Want", price: "", emoji: "🛍️", image: "" });

const cellInput = "h-9 rounded-lg border-slate-200 text-xs";

export default function BulkItemTable({ startSortOrder = 0, onSaved }) {
  const [rows, setRows] = useState(() => [blankRow(), blankRow(), blankRow()]);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const set = (key, field, value) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, [field]: value } : r)));

  const addRow = () => setRows((rs) => [...rs, blankRow()]);

  const removeRow = (key) =>
    setRows((rs) => (rs.length === 1 ? [blankRow()] : rs.filter((r) => r.key !== key)));

  const filled = rows.filter((r) => r.name.trim());

  const handleSave = async () => {
    if (!filled.length) {
      toast({ title: "Nothing to save", description: "Add at least one item name.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await base44.entities.ChallengeItem.bulkCreate(
        filled.map((r, i) => ({
          name: r.name.trim(),
          sub: r.sub.trim(),
          category: r.category,
          price: Number(r.price) || 0,
          emoji: r.emoji.trim() || "🛍️",
          image: r.image.trim(),
          sort_order: startSortOrder + 1 + i,
        }))
      );
      toast({
        title: `${filled.length} item${filled.length !== 1 ? "s" : ""} added ✅`,
        description: "They are now visible in the shop.",
      });
      setRows([blankRow(), blankRow(), blankRow()]);
      if (onSaved) onSaved();
    } catch (err) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    }
    setSaving(false);
  };

  return (
    <div className="mb-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100">
          <Table2 className="h-4 w-4 text-orange-600" />
        </div>
        <div>
          <p className="text-sm font-black text-slate-800">Add Multiple Items</p>
          <p className="text-[11px] text-slate-400">Fill the table row by row, then save them all at once.</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-separate border-spacing-y-1.5 text-left">
          <thead>
            <tr className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
              <th className="w-8 px-1">#</th>
              <th className="px-1">Item Name</th>
              <th className="px-1">Subtitle</th>
              <th className="px-1">Category</th>
              <th className="w-24 px-1">Price (₱)</th>
              <th className="w-16 px-1">Emoji</th>
              <th className="px-1">Image URL</th>
              <th className="w-8 px-1" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={row.key} className="bg-slate-50">
                <td className="rounded-l-lg px-2 text-[11px] font-bold text-slate-400">{idx + 1}</td>
                <td className="px-1 py-1">
                  <Input
                    value={row.name}
                    onChange={(e) => set(row.key, "name", e.target.value)}
                    placeholder="e.g. Dream Air Fryer"
                    className={cellInput}
                  />
                </td>
                <td className="px-1 py-1">
                  <Input
                    value={row.sub}
                    onChange={(e) => set(row.key, "sub", e.target.value)}
                    placeholder="Brand"
                    className={cellInput}
                  />
                </td>
                <td className="px-1 py-1">
                  <select
                    value={row.category}
                    onChange={(e) => set(row.key, "category", e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-200"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </td>
                <td className="px-1 py-1">
                  <Input
                    type="number"
                    min={0}
                    value={row.price}
                    onChange={(e) => set(row.key, "price", e.target.value)}
                    placeholder="0"
                    className={cellInput}
                  />
                </td>
                <td className="px-1 py-1">
                  <Input
                    value={row.emoji}
                    onChange={(e) => set(row.key, "emoji", e.target.value)}
                    className={`${cellInput} text-center`}
                  />
                </td>
                <td className="px-1 py-1">
                  <Input
                    value={row.image}
                    onChange={(e) => set(row.key, "image", e.target.value)}
                    placeholder="https://…"
                    className={cellInput}
                  />
                </td>
                <td className="rounded-r-lg px-1 py-1">
                  <button
                    onClick={() => removeRow(row.key)}
                    className="rounded-lg bg-red-50 p-1.5 text-red-500 hover:bg-red-100"
                    title="Remove row"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={addRow}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-orange-300 bg-orange-50 px-4 py-2 text-xs font-bold text-orange-600 hover:bg-orange-100"
        >
          <Plus className="h-4 w-4" /> Add New Basket Item
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={handleSave}
          disabled={saving || !filled.length}
          className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-black text-white shadow-lg shadow-orange-500/30 disabled:opacity-40"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving…" : `Save ${filled.length || ""} Item${filled.length === 1 ? "" : "s"}`}
        </motion.button>
      </div>
    </div>
  );
}