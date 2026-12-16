// Horizontal bars with a percentage, like the "Popular filters" card.
export default function BreakdownBars({ rows, total }) {
  return (
    <div className="mt-4 flex flex-col gap-3">
      {rows.map((row) => {
        const percent = total ? Math.round((row.value / total) * 100) : 0;
        return (
          <div key={row.label} className="flex items-center gap-3 text-sm">
            <span className="w-16 shrink-0">{row.label}</span>
            <div className="h-2.5 flex-1 rounded-full bg-white/50">
              <div
                className="h-2.5 rounded-full bg-sage"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="w-10 shrink-0 text-right text-xs font-bold">
              {percent}%
            </span>
          </div>
        );
      })}
    </div>
  );
}
