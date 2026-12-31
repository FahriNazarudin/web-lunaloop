import multer from "multer";

const maxFileSize = 5 * 1024 * 1024;
export const maxProductImages = 8;
const upload = multer({
  limits: {
    fileSize: maxFileSize,
    files: maxProductImages,
    fields: 5,
    fieldSize: 8192,
  },
});

export const uploadImages = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "images", maxCount: maxProductImages },
]);

export const uploadProductImport = multer({
  limits: {
    fileSize: maxFileSize,
    files: maxProductImages,
    fields: 1,
    fieldSize: 10 * 1024 * 1024,
  },
}).array("images", maxProductImages);
