import { useEffect } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import { useAuth } from "../hooks/useAuth";
import { formatDateTime } from "../utils/format";

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-200 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </dt>
      <dd className="font-semibold text-slate-900">{children}</dd>
    </div>
  );
}

export default function Dashboard() {
  const { user, refreshUser } = useAuth();

  // Always show what is stored in the database right now
  useEffect(() => {
    refreshUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!user) return null;

  return (
    <div className="min-h-[70vh] bg-brand-50/60">
      <Container className="py-12 sm:py-16">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-2xl font-extrabold text-white"
          >
            {user.username.charAt(0).toUpperCase()}
          </span>
          <div>
            <h1 className="text-3xl font-extrabold text-brand-900">
              Hi, {user.username}
            </h1>
            <p className="text-slate-600">Welcome to your CheeseBox dashboard.</p>
          </div>
        </div>

        <Card className="mt-8 max-w-2xl">
          <h2 className="text-lg font-bold text-slate-900">Your account</h2>
          <dl className="mt-2">
            <Row label="Username">{user.username}</Row>
            <Row label="Email">{user.email}</Row>
            <Row label="Role">
              <span className="rounded-full bg-brand-100 px-3 py-1 text-sm capitalize text-brand-700">
                {user.role}
              </span>
            </Row>
            <Row label="Account created">{formatDateTime(user.created_at)}</Row>
          </dl>
        </Card>
      </Container>
    </div>
  );
}
