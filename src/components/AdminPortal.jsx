import React, { useState } from "react";
import { motion } from "framer-motion";
import { X, Lock, Wallet, Package, Ticket, BarChart3 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BudgetManager from "@/components/admin/BudgetManager";
import ItemManager from "@/components/admin/ItemManager";
import PromotionManager from "@/components/admin/PromotionManager";
import ResultsView from "@/components/admin/ResultsView";

const PIN = "0000";

export default function AdminPortal({ budget, onClose, onBudgetChange }) {
  const [pin, setPin] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (pin === PIN) {
      setUnlocked(true);
      setError("");
    } else {
      setError("Incorrect PIN");
      setPin("");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] overflow-y-auto bg-slate-50"
    >
      {!unlocked ? (
        <div className="flex min-h-screen items-center justify-center px-6">
          <form
            onSubmit={submit}
            className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-xl ring-1 ring-slate-100"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900">
              <Lock className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-center text-lg font-black text-slate-800">Admin Access</h2>
            <p className="mt-1 text-center text-xs text-slate-400">Enter your 4-digit PIN</p>

            <input
              autoFocus
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, "").slice(0, 4));
                setError("");
              }}
              placeholder="••••"
              className="mt-5 w-full rounded-xl border border-slate-200 bg-slate-50 py-3 text-center text-2xl font-black tracking-[0.4em] text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            {error && <p className="mt-2 text-center text-xs font-bold text-red-500">{error}</p>}

            <button
              type="submit"
              disabled={pin.length !== 4}
              className="mt-4 w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white disabled:opacity-40"
            >
              Unlock
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 w-full rounded-xl py-2.5 text-xs font-bold text-slate-400"
            >
              Cancel
            </button>
          </form>
        </div>
      ) : (
        <div>
          <header className="sticky top-0 z-30 bg-gradient-to-r from-slate-800 to-slate-900 px-5 py-4 text-white shadow-lg">
            <div className="mx-auto flex max-w-3xl items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500 text-xs font-black">
                  A
                </div>
                <div>
                  <h1 className="text-base font-black leading-none">Admin Portal</h1>
                  <p className="text-[11px] text-slate-400">Basket Shopping Challenge</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold"
              >
                <X className="h-3.5 w-3.5" /> Close
              </button>
            </div>
          </header>

          <main className="mx-auto max-w-3xl px-4 py-5">
            <Tabs defaultValue="budget">
              <TabsList className="mb-4 grid w-full grid-cols-4">
                <TabsTrigger value="budget" className="flex items-center gap-1 text-xs">
                  <Wallet className="h-3.5 w-3.5" /> Budget
                </TabsTrigger>
                <TabsTrigger value="items" className="flex items-center gap-1 text-xs">
                  <Package className="h-3.5 w-3.5" /> Items
                </TabsTrigger>
                <TabsTrigger value="promos" className="flex items-center gap-1 text-xs">
                  <Ticket className="h-3.5 w-3.5" /> Promos
                </TabsTrigger>
                <TabsTrigger value="results" className="flex items-center gap-1 text-xs">
                  <BarChart3 className="h-3.5 w-3.5" /> Results
                </TabsTrigger>
              </TabsList>

              <TabsContent value="budget">
                <BudgetManager budget={budget} onSaved={onBudgetChange} />
              </TabsContent>
              <TabsContent value="items">
                <ItemManager />
              </TabsContent>
              <TabsContent value="promos">
                <PromotionManager />
              </TabsContent>
              <TabsContent value="results">
                <ResultsView budget={budget} />
              </TabsContent>
            </Tabs>
          </main>
        </div>
      )}
    </motion.div>
  );
}