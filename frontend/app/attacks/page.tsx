"use client";

import ThreatCard from "@/components/ThreatCard";
import { useApp } from "@/components/AppState";
import { post } from "@/lib/api";

const ATTACKS = [
  { name: "impersonation", title: "Impersonation", text: "Someone poses as a trusted agent." },
  { name: "fake_reviews", title: "Fake Reviews", text: "Someone tries to inflate reputation." },
  { name: "bad_work", title: "Bad Work", text: "An agent submits incorrect work." },
];

export default function AttacksPage() {
  const { run, busy, demoKey, clearTasks, resetCount } = useApp();

  const reset = () => {
    if (!window.confirm("Restore demo data and erase all history?")) return;
    run(async () => {
      await post("/reset", demoKey);
      clearTasks();
    }, true);
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Attack Simulator</h1>
          <p className="text-sm text-slate-500">Test the network against three threats.</p>
        </div>
        <button className="btn" disabled={busy} onClick={reset}>Reset demo</button>
      </header>
      <div className="grid gap-4 xl:grid-cols-3" key={resetCount}>
        {ATTACKS.map((a) => <ThreatCard key={a.name} {...a} />)}
      </div>
    </div>
  );
}