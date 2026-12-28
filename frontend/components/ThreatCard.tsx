"use client";

import { AttackResult, post } from "@/lib/api";
import { show } from "@/lib/utils";
import { useState } from "react";
import { useApp } from "./AppState";
import StatusBadge from "./StatusBadge";

export default function ThreatCard({ name, title, text }: { name: string; title: string; text: string }) {
  const { run, busy, demoKey } = useApp();
  const [result, setResult] = useState<AttackResult>();

  const attack = () =>
    run(async () => {
      setResult(undefined);
      setResult(await post<AttackResult>(`/attacks/${name}`, demoKey));
    }, true);

  return (
    <article className="card space-y-3">
      <h2 className="font-semibold">{title}</h2>
      <p className="text-sm text-slate-500">{text}</p>
      <button className="btn btn-primary" disabled={busy} onClick={attack}>Run attack</button>
      {result && (
        <div className="space-y-2 border-t border-violet-100 pt-3 text-sm break-words">
          <StatusBadge status={result.succeeded ? "breached" : "defended"}
            label={result.succeeded ? "Attack succeeded" : "Defence worked"} />
          <p><b>Attempted:</b> {show(result.attempted)}</p>
          <p><b>Response:</b> {show(result.response)}</p>
          <p><b>Score:</b> {show(result.score_before)} → {show(result.score_after)}</p>
        </div>
      )}
    </article>
  );
}