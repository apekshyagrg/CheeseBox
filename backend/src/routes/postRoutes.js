import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { uploadStrip, fileUrl } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import { removeUpload } from "../utils/files.js";
import * as Post from "../models/postModel.js";
import { AppError } from "../utils/AppError.js";

const router = Router();
router.use(protect);

const cleanCaption = (body) => {
  const caption = String(body?.caption ?? "").trim();
  if (caption.length > 200) throw new AppError("Caption must be 200 characters or less", 400);
  return caption;
};

async function getPost(id) {
  const post = /^\d{1,9}$/.test(id) && (await Post.findPost(id));
  if (!post) throw new AppError("Post not found", 404);
  return post;
}

router.get("/", async (req, res) => res.json({ message: "Posts retrieved", posts: await Post.listPosts() }));
router.get("/:id", async (req, res) => res.json({ message: "Post retrieved", post: await getPost(req.params.id) }));

router.post("/", uploadStrip, checkFileSignature, async (req, res) => {
  const caption = cleanCaption(req.body);
  if (!req.file) throw new AppError("Image is required", 400);
  const post = await Post.insertPost(req.userId, caption, fileUrl(req.file));
  res.status(201).json({ message: "Post created", post });
});

// Only the owner can edit
router.put("/:id", async (req, res) => {
  const post = await getPost(req.params.id);
  if (post.user_id !== req.userId) throw new AppError("Not your post", 403);
  res.json({ message: "Post updated", post: await Post.updateCaption(post.post_id, cleanCaption(req.body)) });
});

// Owner or admin can delete
router.delete("/:id", async (req, res) => {
  const post = await getPost(req.params.id);
  if (post.user_id !== req.userId && req.user.role !== "admin") throw new AppError("Not allowed", 403);
  await Post.removePost(post.post_id);
  await removeUpload(post.image_url);
  res.json({ message: "Post deleted" });
});

export default router;
