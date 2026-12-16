import { useState } from "react";
import Modal from "./Modal";
import Input from "../ui/Input";
import PasswordInput from "../ui/PasswordInput";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { adminApi } from "../../api/client";
import { validateUserForm } from "../../utils/validators";

// Create (no `user`) or edit (`user` given) a user.
export default function UserFormModal({ user, currentUserId, onClose, onSaved, onAuthError }) {
  const isCreate = !user;
  const isSelf = !isCreate && user.user_id === currentUserId;

  const [form, setForm] = useState({
    username: user?.username ?? "",
    email: user?.email ?? "",
    password: "",
    role: user?.role ?? "user",
    status: user?.status ?? "active",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateUserForm(form, { isCreate });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      username: form.username.trim(),
      email: form.email.trim(),
      role: form.role,
      status: form.status,
    };
    if (form.password) payload.password = form.password;

    setSaving(true);
    try {
      const data = isCreate
        ? await adminApi.createUser(payload)
        : await adminApi.updateUser(user.user_id, payload);
      onSaved(data.message);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        // Session ended or admin rights were removed. Self-edit rules also
        // return 400 so they are shown below instead.
        onAuthError?.(err);
      }
      setServerError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={isCreate ? "Add user" : "Edit user"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>
        <Input
          id="form-username"
          name="username"
          label="Username"
          value={form.username}
          onChange={handleChange}
          error={errors.username}
          autoComplete="off"
        />
        <Input
          id="form-email"
          name="email"
          type="email"
          label="Email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="off"
          disabled={user?.is_primary_admin}
        />
        {user?.is_primary_admin && (
          <p className="-mt-2 text-xs text-slate-600">
            The primary admin email is set in the backend .env file.
          </p>
        )}
        <PasswordInput
          id="form-password"
          name="password"
          label={isCreate ? "Password" : "New password (leave blank to keep)"}
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="new-password"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            id="form-role"
            name="role"
            label="Role"
            value={form.role}
            onChange={handleChange}
            error={errors.role}
            disabled={isSelf}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </Select>
          <Select
            id="form-status"
            name="status"
            label="Status"
            value={form.status}
            onChange={handleChange}
            disabled={isSelf}
          >
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </Select>
        </div>
        {isSelf && (
          <p className="text-xs text-slate-600">
            You cannot change your own role or status.
          </p>
        )}
        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : isCreate ? "Create user" : "Save changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
