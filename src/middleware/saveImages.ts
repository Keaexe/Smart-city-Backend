import multer from "multer";

// configure multer
const images = multer({
  dest: "images/",
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, callback) => callback(null, file.mimetype.startsWith("image/")) // accept only images
});

// create a middleware for this form format
// the middleware will save image to /images
export const softwareImages = images.fields([
  { name: "picture", maxCount: 1 },
  { name: "screenshot_1", maxCount: 1 },
  { name: "screenshot_2", maxCount: 1 },
  { name: "screenshot_3", maxCount: 1 }
]);
