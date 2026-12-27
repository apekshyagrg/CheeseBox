import fs from "node:fs";
import multer from "multer";
import { AppError } from "../utils/AppError.js";

const TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

function createUploader({ folder, field, maxSize }) {
  const directory = `uploads/${folder}`;
  fs.mkdirSync(directory, { recursive: true });
  const upload = multer({
    storage: multer.diskStorage({
      destination: directory,
      filename: (req, file, cb) => cb(null, crypto.randomUUID() + TYPES[file.mimetype]),
    }),
    limits: { fileSize: maxSize, files: 1 },
    fileFilter: (req, file, cb) =>
      TYPES[file.mimetype] ? cb(null, true) : cb(new AppError("Only JPG, PNG or WEBP images", 400)),
  }).single(field);

  return (req, res, next) =>
    upload(req, res, (err) =>
      next(err?.code === "LIMIT_FILE_SIZE" ? new AppError("Image is too large", 400) : err));
}

export const uploadAvatar = createUploader({ folder: "avatars", field: "avatar", maxSize: 2 * 1024 * 1024 });
export const uploadStrip = createUploader({ folder: "strips", field: "image", maxSize: 3 * 1024 * 1024 });
export const uploadEvent = createUploader({ folder: "events", field: "image", maxSize: 3 * 1024 * 1024 });
export const fileUrl = (file) => "/" + file.path.replaceAll("\\", "/");

// If the request fails after the file was saved, remove the file
export function cleanupUpload(err, req, res, next) {
  if (req.file) fs.rm(req.file.path, { force: true }, () => {});
  next(err);
}
