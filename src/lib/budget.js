import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export const DEFAULT_BUDGET = 5000;

export const peso = (n) => "₱" + Number(n || 0).toLocaleString();

export async function fetchBudget() {
  const list = await base44.entities.ChallengeSettings.list("-created_date", 1);
  const rec = list[0];
  if (rec && typeof rec.budget === "number" && rec.budget > 0) return rec.budget;
  return DEFAULT_BUDGET;
}

export async function saveBudget(value) {
  const list = await base44.entities.ChallengeSettings.list("-created_date", 1);
  const rec = list[0];
  if (rec) {
    await base44.entities.ChallengeSettings.update(rec.id, { budget: value });
  } else {
    await base44.entities.ChallengeSettings.create({ budget: value });
  }
  return value;
}

export function useBudget() {
  const [budget, setBudget] = useState(DEFAULT_BUDGET);

  const reload = () => fetchBudget().then(setBudget).catch(() => {});

  useEffect(() => { reload(); }, []);

  return { budget, reload };
}