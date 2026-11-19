import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Loader2, ImageOff } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import ItemEditDialog from "@/components/admin/ItemEditDialog";
import BulkItemTable from "@/components/admin/BulkItemTable";

const peso = (n) => "₱" + n.toLocaleString();

export default function ItemManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const { toast } = useToast();

  const load = () => {
    base44.entities.ChallengeItem.list('sort_order', 100)
      .then(setItems)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (item) => {
    if (!confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try {
      await base44.entities.ChallengeItem.delete(item.id);
      toast({ title: "Item deleted 🗑️", description: `${item.name} was removed.` });
      load();
    } catch (err) {
      toast({ title: "Delete failed", description: err.message, variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-bold text-slate-600">{items.length} items</p>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setEditing({})}
          className="flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-orange-500/30"
        >
          <Plus className="h-4 w-4" /> Add Item
        </motion.button>
      </div>

      <BulkItemTable
        startSortOrder={items.reduce((m, i) => Math.max(m, i.sort_order || 0), 0)}
        onSaved={load}
      />

      <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-400">
        Current Items
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-100"
          >
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
              {item.image ? (
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-300">
                  <ImageOff className="h-5 w-5" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-bold text-slate-800">{item.name}</p>
              <p className="text-xs text-slate-400">{item.category}</p>
              <p className="text-sm font-black text-orange-600">{peso(item.price)}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => setEditing(item)}
                className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => handleDelete(item)}
                className="rounded-lg bg-red-50 p-1.5 text-red-500 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {editing && (
          <ItemEditDialog
            item={editing}
            onClose={() => setEditing(null)}
            onSaved={() => { setEditing(null); load(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}