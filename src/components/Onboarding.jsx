import React from "react";
import { ShoppingBag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Onboarding({ name, setName, onStart }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-24">
      <div className="mb-10 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-600 shadow-xl shadow-blue-600/30">
          <span className="text-3xl font-black tracking-tight text-white">44</span>
        </div>
        <h1 className="text-4xl font-black tracking-tight text-blue-900">
          Base 44
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-400">
          The Budol Budget Challenge
        </p>
      </div>

      <div className="w-full max-w-sm rounded-3xl bg-white/80 p-6 shadow-xl shadow-sky-100/60 ring-1 ring-sky-100 backdrop-blur">
        <label className="mb-2 block text-sm font-semibold text-slate-600">
          Enter your name to start the activity
        </label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onStart()}
          placeholder="Your name"
          className="mb-4 h-12 rounded-xl border-sky-100 bg-sky-50/60 text-base"
        />
        <Button
          onClick={onStart}
          disabled={!name.trim()}
          className="h-12 w-full rounded-xl bg-blue-600 text-base font-semibold hover:bg-blue-700 disabled:opacity-40"
        >
          <ShoppingBag className="mr-2 h-5 w-5" />
          Enter Shopping Mall
        </Button>
      </div>
    </div>
  );
}