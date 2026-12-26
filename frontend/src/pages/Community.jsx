import { useEffect, useState } from "react";
import { postApi, fileUrl } from "../api/client";
import { useAuth } from "../context/AuthContext";

const chip = "rounded-full border border-[#4a1d3f] bg-[#fff8ee] px-4 py-1.5 text-sm text-[#4a1d3f]";
const pink = "rounded-lg border border-[#4a1d3f] bg-[#e5708f] px-4 py-2 text-sm font-semibold text-[#4a1d3f] disabled:opacity-60";

export default function Community() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState("Loading posts...");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null); // { id, caption }

  async function load() {
    try {
      const data = await postApi.list();
      setPosts(data.posts);
      setStatus(data.posts.length ? "" : "No posts yet. Share the first strip.");
    } catch (err) {
      setStatus(err.message);
    }
  }
  useEffect(() => { load(); }, []);

  async function run(action) {
    setBusy(true);
    try {
      await action();
      await load();
    } catch (err) {
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleCreate(e) {
    e.preventDefault();
    const form = e.currentTarget;
    run(async () => {
      await postApi.create(new FormData(form));
      form.reset();
    });
  }

  return (
    <div className="min-h-[70vh] bg-[#fff8ee] text-[#4a1d3f]">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-8 lg:px-12">
        <div className="flex items-end justify-between gap-4">
          <h1 className="text-3xl font-extrabold">Community</h1>
          <img src="/strip.svg" alt="Photo strip with three smiling faces" className="h-32 -rotate-6 sm:h-44" />
        </div>
        <form onSubmit={handleCreate} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input type="file" name="image" required accept="image/png,image/jpeg,image/webp" className="text-sm" />
          <input name="caption" maxLength={200} placeholder="Write a caption" className="min-w-0 flex-1 rounded-lg border border-[#4a1d3f] bg-white px-3 py-2 text-sm" />
          <button className={pink} disabled={busy}>+ Post a strip</button>
        </form>
        {status && <p role="status" className="mt-4 text-sm">{status}</p>}

        <div className="mt-6 grid gap-5 sm:grid-cols-[repeat(auto-fill,minmax(18rem,1fr))]">
          {posts.map((post) => (
            <article key={post.post_id} className="flex flex-col gap-3 rounded-xl border border-[#4a1d3f] bg-[#ffe7c2] p-4">
              <div className="flex items-center gap-2">
                {post.avatar_url ? (
                  <img src={fileUrl(post.avatar_url)} alt="" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="h-8 w-8 rounded-full bg-[#f8bf5c]" />
                )}
                <strong className="text-sm">@{post.username}</strong>
                <span className="ml-auto text-xs">{new Date(post.created_at).toLocaleDateString()}</span>
              </div>
              <img src={fileUrl(post.image_url)} alt={post.caption || "Photo strip"} className="h-72 w-full rounded-lg bg-[#e5a9d4] object-contain" />
              {editing?.id === post.post_id ? (
                <input aria-label="Caption" maxLength={200} value={editing.caption} onChange={(e) => setEditing({ ...editing, caption: e.target.value })} className="rounded-lg border border-[#4a1d3f] px-3 py-2 text-sm" />
              ) : (
                <p className="text-sm">{post.caption}</p>
              )}
              <div className="mt-auto flex gap-2">
                {post.user_id === user.user_id &&
                  (editing?.id === post.post_id ? (
                    <button type="button" className={chip} disabled={busy} onClick={() => run(async () => { await postApi.update(editing.id, editing.caption); setEditing(null); })}>Save</button>
                  ) : (
                    <button type="button" className={chip} onClick={() => setEditing({ id: post.post_id, caption: post.caption })}>Edit</button>
                  ))}
                {(post.user_id === user.user_id || user.role === "admin") && (
                  <button type="button" className={chip} disabled={busy} onClick={() => run(() => postApi.remove(post.post_id))}>Delete</button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
