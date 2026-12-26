import fs from "node:fs/promises";
import { AppError } from "../utils/AppError.js";

const SIGNATURES = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) => b[0] === 0x89 && b.toString("ascii", 1, 4) === "PNG",
  "image/webp": (b) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
};

// Checks the real file content, not just the type the browser claims
export async function checkFileSignature(req, res, next) {
  if (!req.file) return next();
  const buffer = Buffer.alloc(12);
  const handle = await fs.open(req.file.path, "r");
  try {
    await handle.read(buffer, 0, 12, 0);
  } finally {
    await handle.close();
  }
  if (!SIGNATURES[req.file.mimetype](buffer)) {
    throw new AppError("File content does not match its type", 400);
  }
  next();
}
