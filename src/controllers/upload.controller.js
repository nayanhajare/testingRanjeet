import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDir = path.resolve(process.cwd(), 'server', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, uploadDir);
  },
  filename: function (_req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, unique + ext);
  },
});

export const uploader = multer({ storage });

export function handleUpload(req, res) {
  const file = req.file;
  if (!file) return res.status(400).json({ message: 'No file' });
  const publicUrl = `/uploads/${file.filename}`;
  res.status(201).json({ url: publicUrl });
}
