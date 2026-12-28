"use client";

import { Agent, post } from "@/lib/api";
import { shortKey } from "@/lib/utils";
import { useApp } from "./AppState";
import ReputationChart from "./ReputationChart";
import StatusBadge from "./StatusBadge";

export default function AgentCard({ agent: a }: { agent: Agent }) {
  const { run, busy, demoKey } = useApp();
  const action = a.status === "active" ? "stop" : "restore";
  return (
    <article className="card space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold">{a.name}</h2>
          <p className="text-xs text-slate-500">Owner: {a.owner}</p>
        </div>
        <StatusBadge status={a.status} />
      </div>
      <ReputationChart score={a.score} passed={a.passed} failed={a.failed} />
      <div className="text-sm"><span className="label">Skills </span>{a.skills.join(", ")}</div>
      <div className="text-sm"><span className="label">Permissions </span>{a.permissions.join(", ")}</div>
      <div className="font-mono text-xs text-slate-500" title={a.public_key}>Public key {shortKey(a.public_key)}</div>
      <button className="btn capitalize" disabled={busy}
        onClick={() => run(() => post(`/agents/${a._id}/${action}`, demoKey), true)}>
        {action}
      </button>
    </article>
  );
}