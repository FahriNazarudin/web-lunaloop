import multer from "multer";

const maxFileSize = 5 * 1024 * 1024;
const upload = multer({
  limits: { fileSize: maxFileSize, files: 1, fields: 4, fieldSize: 8192 },
});

export const uploadImage = upload.single("image");
