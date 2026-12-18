import { readFile } from "node:fs/promises";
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

// read an image from disk and return it as a data URL, usable directly in <img src="...">
// returns null if the file is missing (e.g. seeded rows with fake paths)
export async function readImage(path: string): Promise<string | null> {
  try {
    const data = await readFile(path);
    return `data:${mimeTypeFromPath(path)};base64,${data.toString("base64")}`;
  } catch (e) {
    console.error(`could not read image ${path}`, e);
    return null;
  }
}
