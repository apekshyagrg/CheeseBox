import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { initDb } from "./src/config/initDb.js";
import authRoutes from "./src/routes/authRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";

import postRoutes from "./src/routes/postRoutes.js";

import profileRoutes from "./src/routes/profileRoutes.js";
import { cleanupUpload } from "./src/middleware/upload.js";

import eventRoutes from "./src/routes/eventRoutes.js";

const app = express();
const PORT = process.env.PORT || 8000;

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5500")
  .split(",")
  .map((o) => o.trim());

// credentials: true lets the browser send/receive the login cookie
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(logger);

app.get("/", (req, res) => {
  res.json({ message: "CheeseBox API is running" });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok", message: "Backend is healthy",

  });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

app.use("/api/posts", postRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/profile", profileRoutes);
app.use("/uploads", express.static("uploads"));

app.use(notFound);
app.use(cleanupUpload);
app.use(errorHandler);

async function start() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing. Copy .env.example to .env and set it.");
    }
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server running on ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server", error.message);
    process.exit(1);
  }
}
start();
