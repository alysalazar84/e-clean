// backend/middleware/upload.js
const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

// Crea la carpeta si no existe
const uploadDir = path.join(__dirname, '../uploads/avarias');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename:    (req, file, cb) => {
    const ext    = path.extname(file.originalname);
    const nombre = `avaria-${req.params.id || 'new'}-${Date.now()}${ext}`;
    cb(null, nombre);
  },
});

const fileFilter = (req, file, cb) => {
  const permitidos = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime'];
  permitidos.includes(file.mimetype)
    ? cb(null, true)
    : cb(new Error(`Tipo não suportado: ${file.mimetype}`), false);
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB
});