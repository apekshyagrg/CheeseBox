import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AdminCard from "../components/admin/AdminCard";
import UserFormModal from "../components/admin/UserFormModal";
import UserDetailsModal from "../components/admin/UserDetailsModal";
import DeleteUserModal from "../components/admin/DeleteUserModal";
import { pillButtonClass, solidButtonClass } from "../components/admin/adminStyles";
import Alert from "../components/ui/Alert";
import { adminApi } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useDebounce } from "../hooks/useDebounce";
import { formatShortDate } from "../utils/format";

const PAGE_SIZE = 10;
const filterClass =
  "min-h-9 rounded-full border-2 border-brand-900 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-brand-100";

export default function AdminUsers() {
  const { user: me, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();

  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState(searchParams.get("search") ?? "");
  const search = useDebounce(searchInput.trim(), 300);
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // null | { type: "create" } | { type: "edit"|"view"|"delete", user }
  const [modal, setModal] = useState(null);

  // Session ended or admin rights removed: re-check, which redirects
  const handleAuthError = useCallback(() => refreshUser(), [refreshUser]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.listUsers({ page, limit: PAGE_SIZE, search, role, status });
      setUsers(data.users);
      setTotal(data.total);
      setTotalPages(data.totalPages);
      setError("");
      // e.g. the last user on the final page was deleted
      if (page > data.totalPages) setPage(data.totalPages);
    } catch (err) {
      setError(err.message);
      if (err.status === 401 || err.status === 403) handleAuthError(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, role, status, handleAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  // Back to the first page whenever the search text changes
  useEffect(() => {
    setPage(1);
  }, [search]);

  function closeModal() {
    setModal(null);
  }

  function afterChange(message) {
    setModal(null);
    setNotice(message);
    load();
  }

  async function changeRole(target, newRole) {
    setNotice("");
    try {
      const data = await adminApi.updateRole(target.user_id, newRole);
      setNotice(`${target.username}: ${data.message.toLowerCase()}`);
      load();
    } catch (err) {
      setError(err.message);
      if (err.status === 401 || err.status === 403) handleAuthError(err);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Users</h1>
          <p className="text-sm">{total} registered user{total === 1 ? "" : "s"}</p>
        </div>
        <button type="button" className={solidButtonClass} onClick={() => setModal({ type: "create" })}>
          + Add user
        </button>
      </div>

      {notice && <Alert type="success">{notice}</Alert>}
      <Alert>{error}</Alert>

      <AdminCard>
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search username or email"
            aria-label="Search users"
            className={`${filterClass} min-w-56 flex-1`}
          />
          <select
            value={role}
            onChange={(e) => { setRole(e.target.value); setPage(1); }}
            aria-label="Filter by role"
            className={filterClass}
          >
            <option value="">All roles</option>
            <option value="user">Users</option>
            <option value="admin">Admins</option>
          </select>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            aria-label="Filter by status"
            className={filterClass}
          >
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-brand-900 text-xs font-extrabold uppercase tracking-wide">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">User</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Created</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = u.user_id === me.user_id;
                // The primary admin can only be managed by itself
                const locked = u.is_primary_admin && !isSelf;
                const lockedTitle = "Protected: only the primary admin can manage this account";
                return (
                  <tr key={u.user_id} className="border-b border-brand-900/20 last:border-b-0">
                    <td className="py-3 pr-3">#{u.user_id}</td>
                    <td className="py-3 pr-3">
                      <p className="font-bold">
                        {u.username}
                        {isSelf && <span className="ml-2 text-xs font-normal">(you)</span>}
                        {u.is_primary_admin && (
                          <span className="ml-2 rounded-full bg-brand-900 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                            Primary
                          </span>
                        )}
                      </p>
                      <p className="text-xs">{u.email}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={u.role}
                        disabled={isSelf || locked}
                        onChange={(e) => changeRole(u, e.target.value)}
                        aria-label={`Role for ${u.username}`}
                        title={
                          locked ? lockedTitle : isSelf ? "You cannot change your own role" : "Change role"
                        }
                        className="min-h-8 rounded-full border-2 border-brand-900 bg-white px-2 text-xs font-semibold capitalize disabled:opacity-60"
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                          u.status === "active"
                            ? "bg-sage/40"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">{formatShortDate(u.created_at)}</td>
                    <td className="py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" className={pillButtonClass} onClick={() => setModal({ type: "view", user: u })}>
                          View
                        </button>
                        <button
                          type="button"
                          className={pillButtonClass}
                          disabled={locked}
                          title={locked ? lockedTitle : "Edit user"}
                          onClick={() => setModal({ type: "edit", user: u })}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={pillButtonClass}
                          disabled={isSelf || locked}
                          title={
                            locked ? lockedTitle : isSelf ? "You cannot delete your own account" : "Delete user"
                          }
                          onClick={() => setModal({ type: "delete", user: u })}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!loading && users.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center">No users found.</td>
                </tr>
              )}
              {loading && users.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center">Loading...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <span>Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button type="button" className={pillButtonClass} disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <button type="button" className={pillButtonClass} disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </div>
        </div>
      </AdminCard>

      {modal?.type === "create" && (
        <UserFormModal
          currentUserId={me.user_id}
          onClose={closeModal}
          onSaved={afterChange}
          onAuthError={handleAuthError}
        />
      )}
      {modal?.type === "edit" && (
        <UserFormModal
          user={modal.user}
          currentUserId={me.user_id}
          onClose={closeModal}
          onSaved={afterChange}
          onAuthError={handleAuthError}
        />
      )}
      {modal?.type === "view" && (
        <UserDetailsModal userId={modal.user.user_id} onClose={closeModal} onAuthError={handleAuthError} />
      )}
      {modal?.type === "delete" && (
        <DeleteUserModal
          user={modal.user}
          onClose={closeModal}
          onDeleted={afterChange}
          onAuthError={handleAuthError}
        />
      )}
    </div>
  );
}
