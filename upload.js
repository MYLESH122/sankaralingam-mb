const multer = require('multer');

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const PDF_TYPES = ['application/pdf'];

function createUploader(allowedMimeTypes, maxSizeBytes) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxSizeBytes },
    fileFilter: (req, file, cb) => {
      if (!allowedMimeTypes.includes(file.mimetype)) {
        const err = new Error(`Unsupported file type (${file.mimetype}). Allowed: ${allowedMimeTypes.join(', ')}`);
        err.statusCode = 400;
        return cb(err);
      }
      cb(null, true);
    },
  });
}

module.exports = {
  uploadImage: createUploader(IMAGE_TYPES, 5 * 1024 * 1024),
  uploadMedia: createUploader(MEDIA_TYPES, 10 * 1024 * 1024),
  uploadPdf: createUploader(PDF_TYPES, 10 * 1024 * 1024),
};
