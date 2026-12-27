import { useState } from "react";
import Avatar from "../ui/Avatar";
import Alert from "../ui/Alert";
import { useAuth } from "../../context/AuthContext";
import { profileApi } from "../../api/client";

export default function AvatarUploader() {
  const { user, refreshUser } = useAuth();
  const [error, setError] = useState("");

  async function run(action) {
    setError("");
    try {
      await action();
      await refreshUser();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleChoose(e) {
    const file = e.target.files[0];
    if (!file) return;
    const data = new FormData();
    data.append("avatar", file);
    run(() => profileApi.upload(data));
    e.target.value = "";
  }

  return (
    <div className="flex flex-col gap-3">
      <Alert>{error}</Alert>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar user={user} className="h-24 w-24 text-4xl" />
        <label className="text-sm font-semibold">
          Change picture (JPG, PNG or WEBP, up to 2 MB)
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleChoose} className="mt-2 block font-normal" />
        </label>
        {user.role === "admin" && user.avatar_url && (
          <button type="button" onClick={() => run(profileApi.remove)} className="text-sm underline">Remove picture</button>
        )}
      </div>
    </div>
  );
}
