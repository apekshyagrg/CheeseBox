import AvatarUploader from "../components/profile/AvatarUploader";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminCard from "../components/admin/AdminCard";
import StatCard from "../components/admin/StatCard";
import WeeklyChart from "../components/admin/WeeklyChart";
import BreakdownBars from "../components/admin/BreakdownBars";
import { pillButtonClass } from "../components/admin/adminStyles";
import Alert from "../components/ui/Alert";
import { adminApi } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { timeAgo } from "../utils/format";

export default function AdminDashboard() {
  const { refreshUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .stats()
      .then((data) => setStats(data.stats))
      .catch((err) => {
        setError(err.message);
        // Session ended or admin rights removed: re-check, which redirects
        if (err.status === 401 || err.status === 403) refreshUser();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!stats) return <p className="py-16 text-center">Loading dashboard...</p>;

  const breakdown = [
    { label: "Users", value: stats.regular_users },
    { label: "Admins", value: stats.admins },
    { label: "Active", value: stats.total_users - stats.blocked },
    { label: "Blocked", value: stats.blocked },
  ];

  return (
    <div className="flex flex-col gap-4">
      <AvatarUploader />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total users"
          value={stats.total_users.toLocaleString()}
          note={`+${stats.new_this_month} this month`}
        />
        <StatCard
          label="New this week"
          value={stats.new_this_week.toLocaleString()}
          note={`${stats.new_today} today`}
        />
        <StatCard
          label="Admins"
          value={stats.admins.toLocaleString()}
          note={`${stats.regular_users} regular users`}
        />
        <StatCard
          label="Blocked accounts"
          value={stats.blocked.toLocaleString()}
          note="Cannot sign in"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <AdminCard title="New sign-ups per week">
          <WeeklyChart weeks={stats.weekly} />
        </AdminCard>
        <AdminCard title="Roles and status">
          <BreakdownBars rows={breakdown} total={stats.total_users} />
        </AdminCard>
      </div>

      <AdminCard title="Recent sign-ups">
        <ul className="mt-3 flex flex-col gap-3">
          {stats.recent.map((u) => (
            <li key={u.user_id} className="flex items-center gap-3 text-sm">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-brand-900 bg-butter text-xs font-extrabold"
              >
                {u.username.charAt(0).toUpperCase()}
              </span>
              <span className="font-bold">@{u.username}</span>
              <span className="hidden truncate sm:inline">{u.email}</span>
              <span className="text-xs">{timeAgo(u.created_at)}</span>
              <Link
                to={`/admin/users?search=${encodeURIComponent(u.username)}`}
                className={`${pillButtonClass} ml-auto`}
              >
                View
              </Link>
            </li>
          ))}
        </ul>
      </AdminCard>
    </div>
  );
}
