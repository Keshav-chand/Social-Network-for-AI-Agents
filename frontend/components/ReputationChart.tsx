export default function ReputationChart({ score, passed, failed }: { score: number; passed: number; failed: number }) {
  const total = passed + failed;
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>Score <b>{score}</b></span>
        <span className="text-slate-500">{passed} passed · {failed} failed</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-violet-100" title="Share of checks passed">
        <div className="h-2 rounded-full bg-[#6D28D9]" style={{ width: total ? `${(passed / total) * 100}%` : 0 }} />
      </div>
    </div>
  );
}