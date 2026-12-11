import multer from "multer";
import { unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { type Request, type Response, type NextFunction } from "express";
import { IMAGE_EXTENSIONS } from "../utils/imageTypes.ts";

// save files random uuid and the right extension
const storage = multer.diskStorage({
  destination: "images/",
  filename: (_req, file, callback) => callback(null, randomUUID() + IMAGE_EXTENSIONS[file.mimetype])
});

// configure multer
const images = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 4, // picture + 3 screenshots
    fields: 10, // non-file fields (name, descriptions, is_open, ...)
    parts: 14 // files + fields
  },
  fileFilter: (_req, file, callback) => callback(null, file.mimetype in IMAGE_EXTENSIONS) // accept only known image types
});

// req.files is an array (.array/.any) or an object of arrays (.fields)
function uploadedFiles(req: Request): Express.Multer.File[] {
  return req.files ? Object.values(req.files).flat() : [];
}

// multer writes the files to disk before validation and the controller run.
// if the request ends in an error (or the client aborts), delete them so they don't pile up.
function removeFilesOnFailure(req: Request, res: Response, next: NextFunction) {
  res.on("close", () => {
    if (res.writableFinished && res.statusCode < 400) return;
    for (const file of uploadedFiles(req)){
      unlink(file.path).catch((e) => console.error(`could not delete ${file.path}`, e));
    }
  });
  next();
}

// create a middleware for this form format
// the middleware will save image to /images
export const saveSoftwareImages = [
  removeFilesOnFailure,
  images.fields([
    { name: "logo", maxCount: 1 },
    { name: "screenshot_1", maxCount: 1 },
    { name: "screenshot_2", maxCount: 1 },
    { name: "screenshot_3", maxCount: 1 }
  ])
];

export function multerErrorHandling(
  err: Error | undefined, _req: Request, res: Response, next: NextFunction
) {
  if (err instanceof multer.MulterError) {
    res.status(400).send(err.message);
    return;
  }
  next(err);
}
// admin creer une categorie, il doit pouvoir envoye une image qui sert a etre une icone
// l'icône de catégorie : une image, champ nommé « icon »
//multer va recuperer le fichier envoye par le client ( proposition)
// removeFilesOnFailure (sert à supprimer le fichier enregistré si une erreur survient pendant le traitement de la requête)
export const saveCategoryIcon = [
  removeFilesOnFailure,
  images.fields([{ name: "icon", maxCount: 1 }]) // partie qui configure la réception de l'image
  // le client doit envoyer un seul fichier (max 1 ), dans un champ nommé exactement icon.
];
