import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { listMessages, sendMessage, markViewOnce, redactViewedOnce } from '../controllers/message.controller.js';

const router = Router();

router.get('/:chatId', protect, listMessages);
router.get('/:chatId/redacted', protect, redactViewedOnce);
router.post('/:chatId', protect, sendMessage);
router.post('/view-once/:messageId', protect, markViewOnce);

export default router;
