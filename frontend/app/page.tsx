"use client";

import ActivityFeed from "@/components/ActivityFeed";
import StatusBadge from "@/components/StatusBadge";
import { useApp, useLoad } from "@/components/AppState";
import { Agent, Invoice, Task, Team, downloadReport, post } from "@/lib/api";
import { cn, money, shortKey } from "@/lib/utils";
import { useState } from "react";

export default function Dashboard() {
  const { tasks, setTask, run, busy, demoKey } = useApp();
  const invoices = useLoad<Invoice[]>("/invoices");
  const agents = useLoad<Agent[]>("/agents");
  const [selected, setSelected] = useState("");

  const invoice = invoices.data?.find((i) => i._id === selected) ?? invoices.data?.[0];
  const taskId = invoice ? tasks[invoice._id] : undefined;
  const task = useLoad<Task>(taskId ? `/tasks/${taskId}` : null);
  const t = task.data;
  const active = t?.status === "running" || t?.status === "awaiting_approval";
  const loadingTask = !!taskId && !t && !task.error;

  const start = () =>
    run(async () => {
      const res = await post<{ task_id: string; team: Team }>("/tasks", undefined, { invoice_id: invoice!._id });
      setTask(invoice!._id, res.task_id);
    });

  const decide = (decision: "release" | "reject") => {
    if (decision === "release" && t?.verdict === "hold" &&
        !window.confirm("The agents recommend HOLD. Release this payment anyway?")) return;
    run(() => post(`/tasks/${t!._id}/decision`, demoKey, { decision }), true);
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Payment Verification</h1>
        <p className="text-sm text-slate-500">No agent is trusted on its word. A human makes the final call.</p>
      </header>

      {invoices.error && <p className="card text-sm">{invoices.error}</p>}

      <section className="space-y-2">
        <h2 className="label">Invoice inbox</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {invoices.data?.map((i) => (
            <button key={i._id} onClick={() => setSelected(i._id)}
              className={cn("card cursor-pointer text-left", i._id === invoice?._id && "border-[#6D28D9]! ring-1 ring-[#6D28D9]")}>
              <div className="text-xs text-slate-500">{i._id}</div>
              <div className="text-xl font-bold">{money(i.amount)}</div>
              <div className="text-sm">{i.vendor_name}</div>
              <div className="font-mono text-xs text-slate-500">A/C {i.account}</div>
            </button>
          ))}
        </div>
      </section>

      {invoice && (
        <section className="card space-y-4 border-l-4 border-l-[#6D28D9]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">{invoice._id} · {invoice.vendor_name}</h2>
              <p className="text-2xl font-bold">{money(invoice.amount)}</p>
              <p className="font-mono text-xs text-slate-500">Pay to {invoice.account} · Vendor {invoice.vendor_id}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {t && <StatusBadge status={t.status} />}
              {t?.verdict && <StatusBadge status={t.verdict} label={`Verdict: ${t.verdict}`} />}
              <button className="btn btn-primary" disabled={busy || active || loadingTask} onClick={start}>
                {t ? "Run again" : "Run check"}
              </button>
            </div>
          </div>

          {task.error && <p className="text-sm">{task.error}</p>}
          {t?.status === "released" && <p className="font-semibold">✓ Approved: payment released (simulated)</p>}
          {t?.status === "rejected" && <p className="font-semibold">✕ Rejected: payment not sent</p>}
          {t?.status === "stopped" && <p className="font-semibold">■ Stopped by a human. If you used Stop All, reset the demo.</p>}

          {t && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                {(["supplier", "payment", "challenger"] as const).map((role) => {
                  const a = agents.data?.find((x) => x._id === t.team[role]);
                  return (
                    <div key={role} className="rounded-xl border border-violet-100 bg-violet-50/50 p-3">
                      <div className="label">{role} agent</div>
                      <div className="font-medium">{a?.name ?? t.team[role]}</div>
                      {a && <div className="truncate font-mono text-xs text-slate-500">Key {shortKey(a.public_key)}</div>}
                      {a && <div className="mt-1"><StatusBadge status={a.status} /></div>}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {t.signature_valid !== undefined && (
                    <StatusBadge status={t.signature_valid ? "valid" : "invalid"}
                      label={t.signature_valid ? "✓ Valid signature" : "Invalid signature"} />
                  )}
                  <button className="btn" onClick={() => run(() => downloadReport(t._id))}>Download report</button>
                </div>
                {t.status === "awaiting_approval" && (
                  <div className="flex gap-2">
                    <button className="btn" disabled={busy} onClick={() => decide("reject")}>Reject</button>
                    <button className="btn btn-primary" disabled={busy} onClick={() => decide("release")}>✓ Approve</button>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      )}

      {t && <ActivityFeed entries={t.timeline} agents={agents.data ?? []} />}
    </div>
  );
}