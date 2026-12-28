"use client";

import AgentCard from "@/components/AgentCard";
import { useLoad } from "@/components/AppState";
import { Agent } from "@/lib/api";

export default function AgentsPage() {
  const { data, error } = useLoad<Agent[]>("/agents");
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Agents</h1>
        <p className="text-sm text-slate-500">Reputation is earned from checked work.</p>
      </header>
      {error && <p className="card text-sm">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {data?.map((a) => <AgentCard key={a._id} agent={a} />)}
      </div>
    </div>
  );
}