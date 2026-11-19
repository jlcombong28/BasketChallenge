import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { X, Upload, Loader2, Save, CheckCircle2, AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const CATEGORIES = ["Urgent Need", "Want", "Home Upgrade"];

export default function ItemEditDialog({ item, onClose, onSaved }) {
  const isNew = !item.id;
  const [form, setForm] = useState({
    name: item.name || "",
    sub: item.sub || "",
    category: item.category || "Want",
    price: item.price || 0,
    image: item.image || "",
    emoji: item.emoji || "🛍️",
    sort_order: item.sort_order ?? 0,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const { toast } = useToast();

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set("image", file_url);
      toast({ title: "Image uploaded", description: "Picture saved to your library." });
    } catch (err) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (isNew) {
        await base44.entities.ChallengeItem.create(form);
        toast({ title: "Item created ✅", description: `${form.name} has been saved.` });
      } else {
        await base44.entities.ChallengeItem.update(item.id, form);
        toast({ title: "Changes saved ✅", description: `${form.name} has been updated.` });
      }
      onSaved();
    } catch (err) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
      setSaving(false);
    }
  };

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
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-black text-slate-800">
            {isNew ? "Add Item" : "Edit Item"}
          </h3>
          <button onClick={onClose} disabled={saving} className="rounded-full bg-slate-100 p-1.5 disabled:opacity-50">
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <Label className="text-xs font-bold">Item Name</Label>
            <Input value={form.name} onChange={(e) => set("name", e.target.value)}
              className="mt-1" placeholder="e.g. Dream Air Fryer" />
          </div>
          <div>
            <Label className="text-xs font-bold">Subtitle / Brand</Label>
            <Input value={form.sub} onChange={(e) => set("sub", e.target.value)}
              className="mt-1" placeholder="e.g. Gaabor" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold">Category</Label>
              <Select value={form.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-bold">Price (₱)</Label>
              <Input type="number" value={form.price}
                onChange={(e) => set("price", Number(e.target.value))} className="mt-1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold">Emoji</Label>
              <Input value={form.emoji} onChange={(e) => set("emoji", e.target.value)}
                className="mt-1" placeholder="🍟" />
            </div>
            <div>
              <Label className="text-xs font-bold">Sort Order</Label>
              <Input type="number" value={form.sort_order}
                onChange={(e) => set("sort_order", Number(e.target.value))} className="mt-1" />
            </div>
          </div>
          <div>
            <Label className="text-xs font-bold">Image</Label>
            <div className="mt-1 flex gap-2">
              <Input value={form.image} onChange={(e) => set("image", e.target.value)}
                className="flex-1" placeholder="Image URL" />
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-1 rounded-xl bg-slate-100 px-3 text-sm font-bold text-slate-600 hover:bg-slate-200 disabled:opacity-50"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              </button>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </div>
            {form.image && (
              <div className="mt-2 h-24 overflow-hidden rounded-xl bg-slate-100">
                <img src={form.image} alt="preview" className="h-full w-full object-cover" />
              </div>
            )}
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          disabled={saving || !form.name.trim()}
          className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 text-sm font-black text-white shadow-lg shadow-orange-500/30 disabled:opacity-40"
        >
          {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
          {isNew ? "Add Item" : "Save Changes"}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}