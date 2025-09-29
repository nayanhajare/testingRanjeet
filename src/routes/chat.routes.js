import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import {
  createDirectChat,
  createGroup,
  myChats,
  addParticipant,
  removeParticipant,
  makeAdmin,
  generateInvite,
  joinByCode,
} from '../controllers/chat.controller.js';

const router = Router();

router.get('/', protect, myChats);
router.post('/direct', protect, createDirectChat);
router.post('/group', protect, createGroup);
router.post('/:chatId/participants', protect, addParticipant);
router.delete('/:chatId/participants', protect, removeParticipant);
router.post('/:chatId/admins', protect, makeAdmin);
router.post('/:chatId/invite', protect, generateInvite);
router.post('/join/:code', protect, joinByCode);

export default router;
