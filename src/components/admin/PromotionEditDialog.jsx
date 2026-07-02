import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Loader2, Save } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { PROMO_TYPES, PROMO_COLORS, promoLabel } from "@/lib/promoUtils";

const COLOR_PREVIEW = {
  orange: "from-orange-500 to-amber-500",
  red: "from-red-500 to-rose-500",
  purple: "from-violet-500 to-purple-600",
  green: "from-emerald-500 to-green-500",
  blue: "from-blue-500 to-cyan-500",
};

export default function PromotionEditDialog({ promo, onClose, onSaved }) {
  const isNew = !promo.id;
  const [form, setForm] = useState({
    title: promo.title || "",
    description: promo.description || "",
    type: promo.type || "percent_off",
    value: promo.value || 0,
    badge_text: promo.badge_text || "",
    color: promo.color || "orange",
    item_id: promo.item_id || "",
    active: promo.active ?? true,
    sort_order: promo.sort_order ?? 0,
  });
  const [items, setItems] = useState([]);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    base44.entities.ChallengeItem.list('sort_order', 200).then(setItems).catch(() => {});
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.title.trim()) return;
    const data = { ...form };
    if (data.type === "buy1take1") data.value = 0;
    setSaving(true);
    try {
      if (isNew) {
        await base44.entities.Promotion.create(data);
        toast({ title: "Promotion created ✅", description: form.title });
      } else {
        await base44.entities.Promotion.update(promo.id, data);
        toast({ title: "Changes saved ✅", description: form.title });
      }
      onSaved();
    } catch (err) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
      setSaving(false);
    }
  };

  const previewPromo = { ...form, badge_text: form.badge_text || promoLabel({ ...form }) };
  const showValue = form.type !== "buy1take1";
  const targetItem = items.find(i => i.id === form.item_id);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !saving && onClose()}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onClick={e => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-black text-slate-800">{isNew ? "Add Promotion" : "Edit Promotion"}</h3>
          <button onClick={onClose} disabled={saving} className="rounded-full bg-slate-100 p-1.5 disabled:opacity-50">
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>

        {/* Live preview */}
        <div className={`mb-4 flex items-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r ${COLOR_PREVIEW[form.color] || COLOR_PREVIEW.orange} px-4 py-3 text-white shadow-lg`}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20">
            🎟️
          </div>
          <div className="min-w-0">
            <p className="text-lg font-black leading-none">{previewPromo.badge_text || promoLabel(previewPromo)}</p>
            <p className="truncate text-xs text-white/80">{form.title || "Promotion title"}</p>
            <p className="text-[10px] text-white/60">{form.item_id ? `On: ${targetItem?.name || "item"}` : "Whole cart"}</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <Label className="text-xs font-bold">Promotion Title</Label>
            <Input value={form.title} onChange={e => set("title", e.target.value)}
              className="mt-1" placeholder="e.g. Flash Sale Friday" />
          </div>
          <div>
            <Label className="text-xs font-bold">Description</Label>
            <Input value={form.description} onChange={e => set("description", e.target.value)}
              className="mt-1" placeholder="e.g. Half price on this item!" />
          </div>

          {/* Applies To — per item or whole cart */}
          <div>
            <Label className="text-xs font-bold">Applies To</Label>
            <Select value={form.item_id || "__cart__"} onValueChange={v => set("item_id", v === "__cart__" ? "" : v)}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__cart__">🛒 Whole Cart (all items)</SelectItem>
                {items.map(it => (
                  <SelectItem key={it.id} value={it.id}>📦 {it.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="mt-0.5 text-[10px] text-slate-400">
              {form.item_id ? "Discount auto-applies when this item is in cart" : "Shopper collects voucher to apply on total"}
            </p>
          </div>

          <div>
            <Label className="text-xs font-bold">Discount Type</Label>
            <Select value={form.type} onValueChange={v => set("type", v)}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PROMO_TYPES.map(t => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label} — {t.desc}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {showValue && (
            <div>
              <Label className="text-xs font-bold">
                {form.type === "percent_off" ? "Discount Percentage (%)" : "Discount Amount (₱)"}
              </Label>
              <Input type="number" value={form.value}
                onChange={e => set("value", Number(e.target.value))} className="mt-1" />
            </div>
          )}
          <div>
            <Label className="text-xs font-bold">Badge Text (optional)</Label>
            <Input value={form.badge_text} onChange={e => set("badge_text", e.target.value)}
              className="mt-1" placeholder={promoLabel({ ...form, badge_text: "" })} />
            <p className="mt-0.5 text-[10px] text-slate-400">Leave blank to auto-generate from type</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold">Color Theme</Label>
              <Select value={form.color} onValueChange={v => set("color", v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PROMO_COLORS.map(c => (
                    <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-bold">Sort Order</Label>
              <Input type="number" value={form.sort_order}
                onChange={e => set("sort_order", Number(e.target.value))} className="mt-1" />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
            <Label className="text-xs font-bold">Active (visible to shoppers)</Label>
            <Switch checked={form.active} onCheckedChange={v => set("active", v)} />
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          disabled={saving || !form.title.trim()}
          className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 text-sm font-black text-white shadow-lg shadow-orange-500/30 disabled:opacity-40"
        >
          {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
          {isNew ? "Create Promotion" : "Save Changes"}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}