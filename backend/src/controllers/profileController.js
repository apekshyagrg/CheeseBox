import { updateUserById } from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";
import { removeUpload } from "../utils/files.js";
import { fileUrl } from "../middleware/upload.js";

export async function updateAvatar(req, res) {
  if (!req.file) throw new AppError("Choose an image to upload", 400);
  const user = await updateUserById(req.userId, { avatar_url: fileUrl(req.file) });
  await removeUpload(req.user.avatar_url);
  res.json({ message: "Profile picture updated", user });
}

// Picture is mandatory for users, so only admins may remove theirs
export async function deleteAvatar(req, res) {
  if (req.user.role !== "admin") throw new AppError("A profile picture is required", 403);
  const user = await updateUserById(req.userId, { avatar_url: null });
  await removeUpload(req.user.avatar_url);
  res.json({ message: "Profile picture removed", user });
}
