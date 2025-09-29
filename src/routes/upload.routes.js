import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { uploader, handleUpload } from '../controllers/upload.controller.js';

const router = Router();

router.post('/', protect, uploader.single('file'), handleUpload);

export default router;
