import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, TrendingUp, CheckCircle2, Loader2, Radio } from "lucide-react";
import { base44 } from "@/api/base44Client";

const peso = (n) => "₱" + n.toLocaleString();
const FUND = 5000;

function StatCard({ icon, label, value, color }) {
  return (
    <div className={`rounded-2xl ${color} p-3`}>
      <div className="flex items-center gap-1.5">
        {icon}
        <p className="text-[10px] font-bold uppercase tracking-wide opacity-80">{label}</p>
      </div>
      <p className="mt-1 text-xl font-black">{value}</p>
    </div>
  );
}

export default function ResultsView() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.ChallengeResult.list('-created_date', 200)
      .then(setResults)
      .finally(() => setLoading(false));

    const unsubscribe = base44.entities.ChallengeResult.subscribe((event) => {
      if (event.type === 'create') {
        setResults((prev) => [event.data, ...prev]);
      }
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
      </div>
    );
  }

  const count = results.length;
  const avgSpend = count ? Math.round(results.reduce((s, r) => s + (r.total_spent || 0), 0) / count) : 0;
  const underBudget = results.filter((r) => (r.total_spent || 0) <= FUND).length;

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          <Radio className="h-4 w-4 text-emerald-500" />
        </motion.div>
        <span className="text-sm font-bold text-emerald-600">Live · Real-time</span>
      </div>

      <div className="mb-5 grid grid-cols-3 gap-2">
        <StatCard icon={<Users className="h-3.5 w-3.5 text-white" />} label="Players" value={count}
          color="bg-blue-500 text-white" />
        <StatCard icon={<TrendingUp className="h-3.5 w-3.5 text-white" />} label="Avg Spend" value={peso(avgSpend)}
          color="bg-orange-500 text-white" />
        <StatCard icon={<CheckCircle2 className="h-3.5 w-3.5 text-white" />} label="In Budget" value={underBudget}
          color="bg-emerald-500 text-white" />
      </div>

      {count === 0 ? (
        <div className="rounded-2xl bg-slate-50 py-16 text-center text-sm text-slate-400">
          No locked bags yet. Waiting for players...
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {results.map((r, idx) => {
              const items = (() => {
                try { return JSON.parse(r.items_json || "[]"); } catch { return []; }
              })();
              const inBudget = (r.total_spent || 0) <= FUND;
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, x: -20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-100"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-sm font-black text-orange-600">
                        {r.user_name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{r.user_name}</p>
                        <p className="text-[11px] text-slate-400">
                          {new Date(r.created_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-black ${inBudget ? "text-emerald-600" : "text-red-500"}`}>
                        {peso(r.total_spent || 0)}
                      </p>
                      <p className="text-[11px] text-slate-400">{r.item_count || 0} items</p>
                    </div>
                  </div>
                  {items.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {items.map((it, i) => (
                        <span key={i} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                          {it.name}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}