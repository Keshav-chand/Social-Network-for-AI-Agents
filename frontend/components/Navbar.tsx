"use client";

import { post } from "@/lib/api";
import { useApp } from "./AppState";

export default function Navbar() {
  const { demoKey, setDemoKey, run, busy, error } = useApp();

  const stopAll = () => {
    if (window.confirm("Stop all runs? New runs stay blocked until you reset the demo."))
      run(() => post("/stop-all", demoKey), true);
  };

  return (
    <header className="sticky top-0 z-10 border-b border-violet-100 bg-white">
      <div className="flex items-center justify-end gap-3 px-4 py-3">
        <input type="password" value={demoKey} onChange={(e) => setDemoKey(e.target.value)}
          placeholder="Demo key" aria-label="Demo key" autoComplete="off"
          className="w-44 rounded-lg border border-violet-200 px-3 py-2 text-sm outline-[#6D28D9]" />
        {/* not disabled by busy: the emergency stop must always work */}
        <button className="btn btn-primary" onClick={stopAll}>■ Stop All</button>
      </div>
      {error && <p role="alert" className="border-t border-violet-100 bg-violet-50 px-4 py-2 text-sm">{error}</p>}
      {busy && <div className="h-0.5 animate-pulse bg-[#6D28D9]" />}
    </header>
  );
}