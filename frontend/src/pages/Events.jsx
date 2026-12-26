import { useEffect, useState } from "react";
import { eventApi, fileUrl } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Container from "../components/layout/Container";

const field = "rounded-lg border border-brand-900 bg-white px-3 py-2 text-sm";
const button = "rounded-lg border border-brand-900 px-4 py-2 text-sm font-semibold";

// Everyone sees events; admins also create, edit and delete them
export default function Events() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const [events, setEvents] = useState([]);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");

  const load = () => eventApi.list().then((d) => setEvents(d.events)).catch((e) => setMessage(e.message));
  useEffect(() => { load(); }, []);

  async function run(action) {
    setMessage("");
    try {
      await action();
      await load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    run(async () => {
      await eventApi.save(editing?.event_id, new FormData(form));
      form.reset();
      setEditing(null);
    });
  }

  return (
    <div className="min-h-[70vh] bg-brand-50 text-brand-900">
      <Container className="py-10">
        <h1 className="text-3xl font-extrabold">Events</h1>
        {isAdmin && (
          <form key={editing?.event_id ?? "new"} onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
            <input name="title" required maxLength={100} placeholder="Event name" defaultValue={editing?.title} className={field} />
            <input name="event_date" type="date" required defaultValue={editing?.event_date} className={field} />
            <input name="image" type="file" accept="image/png,image/jpeg,image/webp" className="text-sm" />
            <button className={button}>{editing ? "Save changes" : "Add event"}</button>
            {editing && <button type="button" onClick={() => setEditing(null)} className="text-sm underline">Cancel</button>}
          </form>
        )}
        {message && <p role="alert" className="mt-3 text-sm">{message}</p>}
        {!events.length && <p className="mt-6">No events yet.</p>}
        <ul className="mt-6 grid gap-5 sm:grid-cols-[repeat(auto-fill,minmax(18rem,1fr))]">
          {events.map((event) => (
            <li key={event.event_id} className="rounded-xl border border-brand-900 bg-white p-4">
              {event.image_url && <img src={fileUrl(event.image_url)} alt="" className="mb-3 h-44 w-full rounded-lg object-cover" />}
              <h2 className="font-bold">{event.title}</h2>
              <p className="text-sm">{event.event_date}</p>
              {isAdmin && (
                <div className="mt-3 flex gap-2">
                  <button type="button" className={button} onClick={() => setEditing(event)}>Edit</button>
                  <button type="button" className={button} onClick={() => window.confirm("Delete this event?") && run(() => eventApi.remove(event.event_id))}>Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
