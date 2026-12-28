import { Agent, TimelineEntry } from "@/lib/api";
import { localTime } from "@/lib/utils";

export default function ActivityFeed({ entries, agents }: { entries: TimelineEntry[]; agents: Agent[] }) {
  const name = (who: string) => agents.find((a) => a._id === who)?.name ?? who;
  return (
    <section className="card">
      <h2 className="mb-4 font-semibold">Why? timeline</h2>
      {!entries.length && <p className="text-sm text-slate-500">No events yet.</p>}
      <ol className="space-y-4 border-l-2 border-violet-200 pl-4">
        {entries.map((e, i) => (
          <li key={i} className="text-sm">
            <div className="text-xs text-slate-500">{localTime(e.at)} · {name(e.who)}</div>
            <div className="font-medium">{e.what}</div>
            <div><b>Why:</b> {e.why}</div>
            {e.effect && <div className="text-slate-500"><b>Effect:</b> {e.effect}</div>}
          </li>
        ))}
      </ol>
    </section>
  );
}