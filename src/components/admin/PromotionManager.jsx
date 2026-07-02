import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Loader2, Ticket, Power, Package } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { promoLabel } from "@/lib/promoUtils";
import PromotionEditDialog from "@/components/admin/PromotionEditDialog";

const COLOR_DOT = {
  orange: "bg-orange-500",
  red: "bg-red-500",
  purple: "bg-violet-500",
  green: "bg-emerald-500",
  blue: "bg-blue-500",
};

export default function PromotionManager() {
  const [promos, setPromos] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const { toast } = useToast();

  const load = () => {
    Promise.all([
      base44.entities.Promotion.list('sort_order', 100),
      base44.entities.ChallengeItem.list('sort_order', 200),
    ]).then(([promoList, itemList]) => {
      setPromos(promoList);
      setItems(itemList);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const itemName = (id) => {
    const it = items.find(i => i.id === id);
    return it ? it.name : "Unknown item";
  };

  const handleDelete = async (promo) => {
    if (!confirm(`Delete "${promo.title}"?`)) return;
    try {
      await base44.entities.Promotion.delete(promo.id);
      toast({ title: "Promotion deleted 🗑️", description: promo.title });
      load();
    } catch (err) {
      toast({ title: "Delete failed", description: err.message, variant: "destructive" });
    }
  };

  const toggleActive = async (promo) => {
    try {
      await base44.entities.Promotion.update(promo.id, { active: !promo.active });
      toast({ title: promo.active ? "Promotion paused" : "Promotion activated", description: promo.title });
      load();
    } catch (err) {
      toast({ title: "Update failed", description: err.message, variant: "destructive" });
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
        <p className="text-sm font-bold text-slate-600">{promos.length} promotions</p>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setEditing({})}
          className="flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-orange-500/30"
        >
          <Plus className="h-4 w-4" /> Add Promotion
        </motion.button>
      </div>

      {promos.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 py-16 text-center text-sm text-slate-400">
          No promotions yet. Create one to tempt your shoppers!
        </div>
      ) : (
        <div className="space-y-2">
          {promos.map((promo, idx) => (
            <motion.div
              key={promo.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-100 ${!promo.active ? "opacity-50" : ""}`}
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${COLOR_DOT[promo.color] || "bg-slate-400"} text-white`}>
                <Ticket className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="truncate text-sm font-bold text-slate-800">{promo.title}</p>
                  <span className="shrink-0 rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-black text-orange-600">
                    {promoLabel(promo)}
                  </span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    promo.item_id ? "bg-violet-100 text-violet-600" : "bg-slate-100 text-slate-500"
                  }`}>
                    {promo.item_id ? (
                      <span className="flex items-center gap-0.5"><Package className="h-2.5 w-2.5" /> {itemName(promo.item_id)}</span>
                    ) : "Whole Cart"}
                  </span>
                </div>
                <p className="truncate text-xs text-slate-400">{promo.description || promo.type}</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => toggleActive(promo)}
                  className={`rounded-lg p-1.5 ${promo.active ? "bg-emerald-50 text-emerald-500" : "bg-slate-100 text-slate-400"}`}
                  title={promo.active ? "Active — tap to pause" : "Paused — tap to activate"}
                >
                  <Power className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setEditing(promo)}
                  className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(promo)}
                  className="rounded-lg bg-red-50 p-1.5 text-red-500 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {editing && (
          <PromotionEditDialog
            promo={editing}
            onClose={() => setEditing(null)}
            onSaved={() => { setEditing(null); load(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}