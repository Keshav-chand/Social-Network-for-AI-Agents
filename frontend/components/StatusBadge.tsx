import { cn } from "@/lib/utils";

const GREEN = ["active", "released", "release", "valid", "defended"];
const AMBER = ["awaiting_approval", "hold", "suspended", "running"];
const RED = ["rejected", "stopped", "failed", "invalid", "breached"];

export default function StatusBadge({ status, label }: { status: string; label?: string }) {
  return (
    <span className={cn(
      "inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
      GREEN.includes(status) && "bg-green-100 text-green-700",
      AMBER.includes(status) && "bg-amber-100 text-amber-800",
      RED.includes(status) && "bg-red-100 text-red-700",
    )}>
      {label ?? status.replace("_", " ")}
    </span>
  );
}