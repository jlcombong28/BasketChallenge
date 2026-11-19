import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldAlert, ArrowLeft, Loader2, Package, BarChart3, Ticket, Wallet } from "lucide-react";
import ItemManager from "@/components/admin/ItemManager";
import ResultsView from "@/components/admin/ResultsView";
import PromotionManager from "@/components/admin/PromotionManager";
import BudgetManager from "@/components/admin/BudgetManager";
import { useBudget } from "@/lib/budget";

export default function Admin() {
  const { budget, reload } = useBudget();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    base44.auth.me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
        <ShieldAlert className="mb-4 h-16 w-16 text-red-400" />
        <h1 className="text-xl font-black text-slate-800">Admin Access Required</h1>
        <p className="mt-2 text-sm text-slate-500">
          You need an admin account to access this panel.
        </p>
        <Link to="/" className="mt-6 flex items-center gap-2 rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-bold text-white">
          <ArrowLeft className="h-4 w-4" /> Back to App
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-slate-800 to-slate-900 px-5 py-4 text-white shadow-lg">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-sm font-black">
              44
            </div>
            <div>
              <h1 className="text-lg font-black leading-none">Admin Panel</h1>
              <p className="text-[11px] text-slate-400">Base 44 · Budol Challenge</p>
            </div>
          </div>
          <Link to="/" className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold">
            <ArrowLeft className="h-3.5 w-3.5" /> Exit
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-5">
        <Tabs defaultValue="items">
          <TabsList className="mb-4 grid w-full grid-cols-4">
            <TabsTrigger value="budget" className="flex items-center gap-1.5">
              <Wallet className="h-4 w-4" /> Budget
            </TabsTrigger>
            <TabsTrigger value="items" className="flex items-center gap-1.5">
              <Package className="h-4 w-4" /> Items
            </TabsTrigger>
            <TabsTrigger value="promos" className="flex items-center gap-1.5">
              <Ticket className="h-4 w-4" /> Promos
            </TabsTrigger>
            <TabsTrigger value="results" className="flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4" /> Results
            </TabsTrigger>
          </TabsList>
          <TabsContent value="budget">
            <BudgetManager budget={budget} onSaved={reload} />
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
  );
}