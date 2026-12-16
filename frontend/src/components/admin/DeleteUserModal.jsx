import { useState } from "react";
import Modal from "./Modal";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import { adminApi } from "../../api/client";

export default function DeleteUserModal({ user, onClose, onDeleted, onAuthError }) {
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    setError("");
    try {
      const data = await adminApi.deleteUser(user.user_id);
      onDeleted(data.message);
    } catch (err) {
      if (err.status === 401 || err.status === 403) onAuthError?.(err);
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Modal title="Delete user?" onClose={onClose}>
      <Alert>{error}</Alert>
      <p className="text-slate-700">
        This permanently deletes <strong>{user.username}</strong> ({user.email}).
        This cannot be undone.
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleDelete}
          disabled={deleting}
          className="bg-red-600 hover:bg-red-700"
        >
          {deleting ? "Deleting..." : "Delete user"}
        </Button>
      </div>
    </Modal>
  );
}
