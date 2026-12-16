// Bar chart of sign-ups per week. The newest week is highlighted.
export default function WeeklyChart({ weeks }) {
  const max = Math.max(...weeks.map((w) => w.count), 1);

  return (
    <div className="mt-4 flex h-56 items-end gap-3 sm:gap-5">
      {weeks.map((week, i) => {
        const isLast = i === weeks.length - 1;
        const height = week.count === 0 ? 2 : Math.max((week.count / max) * 100, 6);
        return (
          <div
            key={week.week_start}
            className="flex h-full flex-1 flex-col justify-end"
            title={`Week of ${week.week_start}: ${week.count} sign-up(s)`}
          >
            <span className="mb-1 text-center text-xs font-bold">{week.count}</span>
            <div
              className={`w-full rounded-t-md ${isLast ? "bg-bar-hot" : "bg-bar"}`}
              style={{ height: `${height}%` }}
            />
            <span className="mt-2 text-center text-[11px]">W{i + 1}</span>
          </div>
        );
      })}
    </div>
  );
}
