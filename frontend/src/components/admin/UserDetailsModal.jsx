import { useEffect, useState } from "react";
import Modal from "./Modal";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import { adminApi } from "../../api/client";
import { formatDateTime } from "../../utils/format";

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-200 py-3 last:border-b-0">
      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </dt>
      <dd className="text-right font-semibold text-slate-900">{children}</dd>
    </div>
  );
}

// Loads the user fresh from the database (GET /api/admin/users/:id).
export default function UserDetailsModal({ userId, onClose, onAuthError }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .getUser(userId)
      .then((data) => setUser(data.user))
      .catch((err) => {
        if (err.status === 401 || err.status === 403) onAuthError?.(err);
        setError(err.message);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return (
    <Modal title="User details" onClose={onClose}>
      <Alert>{error}</Alert>
      {!user && !error && <p className="text-slate-600">Loading...</p>}
      {user && (
        <dl>
          <Row label="User ID">#{user.user_id}</Row>
          <Row label="Username">{user.username}</Row>
          <Row label="Email">{user.email}</Row>
          <Row label="Role"><span className="capitalize">{user.role}</span></Row>
          <Row label="Status"><span className="capitalize">{user.status}</span></Row>
          <Row label="Account created">{formatDateTime(user.created_at)}</Row>
          <Row label="Last login">
            {user.last_login_at ? formatDateTime(user.last_login_at) : "Never"}
          </Row>
        </dl>
      )}
      <div className="mt-5 flex justify-end">
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>
    </Modal>
  );
}
