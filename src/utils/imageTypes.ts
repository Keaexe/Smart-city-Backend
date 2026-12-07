import { extname } from "node:path";

export const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp"
};

// reverse lookup: ".png" -> "image/png"
export function mimeTypeFromPath(path: string): string {
  const ext = extname(path).toLowerCase();
  const entry = Object.entries(IMAGE_EXTENSIONS).find(([, e]) => e === ext);
  if (!entry) {
    throw Error("Unknown file extension");
  }
  return entry[0];
}
