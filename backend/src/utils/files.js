import fs from "node:fs/promises";

export async function removeUpload(url) {
  if (url?.startsWith("/uploads/")) await fs.rm("." + url, { force: true });
}
