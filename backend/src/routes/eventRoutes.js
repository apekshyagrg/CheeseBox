import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { uploadEvent, fileUrl } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import * as Event from "../models/eventModel.js";
import { AppError } from "../utils/AppError.js";
import { removeUpload } from "../utils/files.js";

const router = Router();
router.use(protect);
const adminUpload = [authorize("admin"), uploadEvent, checkFileSignature];

function read(body) {
  const title = String(body?.title ?? "").trim();
  const date = String(body?.event_date ?? "");
  if (!title || title.length > 100) throw new AppError("Title must be 1 to 100 characters", 400);
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new AppError("Use a real date (YYYY-MM-DD)", 400);
  }
  return [title, date];
}

async function getEvent(id) {
  const event = /^\d{1,9}$/.test(id) && (await Event.findEvent(id));
  if (!event) throw new AppError("Event not found", 404);
  return event;
}

router.get("/", async (req, res) => res.json({ message: "Events retrieved", events: await Event.listEvents() }));
router.get("/:id", async (req, res) => res.json({ message: "Event retrieved", event: await getEvent(req.params.id) }));
router.post("/", adminUpload, async (req, res) => {
  const [title, date] = read(req.body);
  const image = req.file ? fileUrl(req.file) : null;
  res.status(201).json({ message: "Event created", event: await Event.insertEvent(title, date, image) });
});
router.put("/:id", adminUpload, async (req, res) => {
  const old = await getEvent(req.params.id);
  const [title, date] = read(req.body);
  const image = req.file ? fileUrl(req.file) : old.image_url;
  const event = await Event.updateEventById(old.event_id, title, date, image);
  if (req.file) await removeUpload(old.image_url);
  res.json({ message: "Event updated", event });
});
router.delete("/:id", authorize("admin"), async (req, res) => {
  const event = await getEvent(req.params.id);
  await Event.removeEvent(event.event_id);
  await removeUpload(event.image_url);
  res.json({ message: "Event deleted" });
});

export default router;
