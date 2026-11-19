import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, TrendingUp, CheckCircle2, Loader2, Radio, Trash2, Clock, Trophy, ChevronDown, ChevronUp, Crown, Package } from "lucide-react";
import { base44 } from "@/api/base44Client";

const peso = (n) => "₱" + n.toLocaleString();

function fmtDuration(sec) {
  if (!sec || sec < 0) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className={`rounded-2xl ${color} p-4`}>
      <div className="flex items-center gap-1.5">
        {icon}
        <p className="text-[10px] font-bold uppercase tracking-wide opacity-80">{label}</p>
      </div>
      <p className="mt-1.5 text-2xl font-black">{value}</p>
      {sub && <p className="mt-0.5 text-[10px] opacity-70">{sub}</p>}
    </div>
  );
}

function ItemRankRow({ rank, name, count, pct, isTop }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black ${isTop ? "bg-orange-100 text-orange-600" : "bg-slate-100 text-slate-500"}`}>
        {isTop && rank === 1 ? <Crown className="h-4 w-4" /> : rank}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <p className="truncate text-xs font-semibold text-slate-700">{name}</p>
          <span className="ml-2 shrink-0 text-xs font-bold text-slate-500">{count}×</span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${isTop ? "bg-orange-400" : "bg-slate-300"}`}
            style={{ width: `${Math.max(pct, 3)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function ResultsView({ budget = 5000 }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("overview");
  const [expandedId, setExpandedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    base44.entities.ChallengeResult.list('-created_date', 200)
      .then(setResults)
      .finally(() => setLoading(false));

    const unsubscribe = base44.entities.ChallengeResult.subscribe((event) => {
      if (event.type === 'create') {
        setResults((prev) => [event.data, ...prev]);
      }
      if (event.type === 'delete') {
        setResults((prev) => prev.filter((r) => r.id !== event.data.id));
      }
    });
    return unsubscribe;
  }, []);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await base44.entities.ChallengeResult.delete(id);
      setResults((prev) => prev.filter((r) => r.id !== id));
    } catch (e) { /* ignore */ }
    setDeletingId(null);
  };

  const stats = useMemo(() => {
    const count = results.length;
    const avgSpend = count ? Math.round(results.reduce((s, r) => s + (r.total_spent || 0), 0) / count) : 0;
    const underBudget = results.filter((r) => (r.total_spent || 0) <= budget).length;
    const durations = results.map((r) => r.duration_seconds || 0).filter((d) => d > 0);
    const avgDuration = durations.length ? Math.round(durations.reduce((s, d) => s + d, 0) / durations.length) : 0;
    const inBudgetPct = count ? Math.round((underBudget / count) * 100) : 0;
    return { count, avgSpend, underBudget, avgDuration, inBudgetPct };
  }, [results, budget]);

  const itemStats = useMemo(() => {
    const map = {};
    results.forEach((r) => {
      let items = [];
      try { items = JSON.parse(r.items_json || "[]"); } catch { items = []; }
      items.forEach((it) => {
        if (!it.name) return;
        if (!map[it.name]) map[it.name] = { count: 0, totalPrice: 0 };
        map[it.name].count++;
        map[it.name].totalPrice += it.price || 0;
      });
    });
    const arr = Object.entries(map).map(([name, v]) => ({ name, ...v }));
    arr.sort((a, b) => b.count - a.count);
    const maxCount = arr.length ? arr[0].count : 1;
    return { sorted: arr, maxCount };
  }, [results]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="rounded-2xl bg-slate-50 py-16 text-center text-sm text-slate-400">
        No orders yet. Waiting for players...
      </div>
    );
  }

  const topItems = itemStats.sorted.slice(0, 5);
  const bottomItems = itemStats.sorted.slice(-5).reverse();

  return (
    <div>
      {/* Live indicator */}
      <div className="mb-4 flex items-center gap-2">
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
          <Radio className="h-4 w-4 text-emerald-500" />
        </motion.div>
        <span className="text-sm font-bold text-emerald-600">Live · Real-time</span>
      </div>

      {/* Toggle */}
      <div className="mb-4 flex rounded-xl bg-slate-100 p-1">
        <button
          onClick={() => setView("overview")}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${view === "overview" ? "bg-white text-slate-800 shadow-sm" : "text-slate-400"}`}
        >
          Overview
        </button>
        <button
          onClick={() => setView("perCustomer")}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${view === "perCustomer" ? "bg-white text-slate-800 shadow-sm" : "text-slate-400"}`}
        >
          Per Customer
        </button>
      </div>

      {/* OVERVIEW */}
      {view === "overview" && (
        <div className="space-y-4">
          {/* Stat cards */}
          <div className="grid grid-cols-2 gap-2">
            <StatCard icon={<Users className="h-4 w-4 text-white" />} label="Total Players" value={stats.count}
              color="bg-blue-500 text-white" />
            <StatCard icon={<TrendingUp className="h-4 w-4 text-white" />} label="Avg Spent" value={peso(stats.avgSpend)}
              sub={`of ${peso(budget)} budget`} color="bg-orange-500 text-white" />
            <StatCard icon={<Clock className="h-4 w-4 text-white" />} label="Avg Time" value={fmtDuration(stats.avgDuration)}
              color="bg-violet-500 text-white" />
            <StatCard icon={<CheckCircle2 className="h-4 w-4 text-white" />} label="In Budget" value={`${stats.inBudgetPct}%`}
              sub={`${stats.underBudget} of ${stats.count}`} color="bg-emerald-500 text-white" />
          </div>

          {/* Most / Least selected */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Most selected */}
            <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
              <div className="mb-3 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-orange-500" />
                <p className="text-sm font-bold text-slate-800">Most Selected</p>
              </div>
              <div className="space-y-2.5">
                {topItems.map((it, i) => (
                  <ItemRankRow key={it.name} rank={i + 1} name={it.name} count={it.count}
                    pct={(it.count / itemStats.maxCount) * 100} isTop />
                ))}
              </div>
            </div>

            {/* Least selected */}
            <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
              <div className="mb-3 flex items-center gap-2">
                <Package className="h-4 w-4 text-slate-400" />
                <p className="text-sm font-bold text-slate-800">Least Selected</p>
              </div>
              <div className="space-y-2.5">
                {bottomItems.map((it, i) => (
                  <ItemRankRow key={it.name} rank={itemStats.sorted.length - i} name={it.name} count={it.count}
                    pct={(it.count / itemStats.maxCount) * 100} isTop={false} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PER CUSTOMER */}
      {view === "perCustomer" && (
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {results.map((r) => {
              const items = (() => {
                try { return JSON.parse(r.items_json || "[]"); } catch { return []; }
              })();
              const inBudget = (r.total_spent || 0) <= budget;
              const expanded = expandedId === r.id;
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, x: -20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-100"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => setExpandedId(expanded ? null : r.id)}
                      className="flex flex-1 items-center gap-2 text-left"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-sm font-black text-orange-600">
                        {r.user_name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{r.user_name}</p>
                        <p className="text-[11px] text-slate-400">
                          {new Date(r.created_date).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </button>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <p className={`text-sm font-black ${inBudget ? "text-emerald-600" : "text-red-500"}`}>
                          {peso(r.total_spent || 0)}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {r.item_count || 0} items · {fmtDuration(r.duration_seconds)}
                        </p>
                      </div>
                      <button
                        onClick={() => setExpandedId(expanded ? null : r.id)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                      >
                        {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        disabled={deletingId === r.id}
                        className="rounded-lg p-1.5 text-red-400 transition hover:bg-red-50 disabled:opacity-40"
                      >
                        {deletingId === r.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {expanded && items.length > 0 && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 space-y-1 border-t border-slate-100 pt-3">
                          {items.map((it, i) => (
                            <div key={i} className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-medium text-slate-400">
                                  {it.category || "Item"}
                                </span>
                                <span className="font-medium text-slate-600">{it.name}</span>
                              </div>
                              <span className="font-bold text-slate-500">{peso(it.price || 0)}</span>
                            </div>
                          ))}
                          <div className="mt-1.5 flex justify-between border-t border-slate-100 pt-1.5 text-xs font-bold">
                            <span className="text-slate-500">Total</span>
                            <span className={inBudget ? "text-emerald-600" : "text-red-500"}>{peso(r.total_spent || 0)}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}