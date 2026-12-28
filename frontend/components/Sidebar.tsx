"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Agent } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useLoad } from "./AppState";
import StatusBadge from "./StatusBadge";

const LINKS = [["/", "Dashboard"], ["/agents", "Agents"], ["/attacks", "Attacks"]];

export default function Sidebar() {
  const path = usePathname();
  const { data } = useLoad<Agent[]>("/agents");
  return (
    <aside className="border-violet-100 bg-white p-4 md:w-64 md:shrink-0 md:border-r">
      <div className="mb-5 text-lg font-bold text-[#6D28D9]">🛡 FalseAlarm</div>
      <nav className="flex gap-1 md:flex-col">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href}
            className={cn("rounded-lg px-3 py-2 text-sm font-medium", path === href ? "bg-violet-100 text-[#6D28D9]" : "hover:bg-violet-50")}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-6 hidden md:block">
        <h2 className="label mb-2">Agents</h2>
        {data?.map((a) => (
          <div key={a._id} className="flex items-center justify-between gap-2 py-2 text-sm">
            <span className="truncate">{a.name}</span>
            <StatusBadge status={a.status} />
          </div>
        ))}
      </div>
    </aside>
  );
}