import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { searchUsers, addFriend, tagFriend, getTags } from '../controllers/user.controller.js';

const router = Router();

router.get('/search', protect, searchUsers);
router.post('/friends', protect, addFriend);
router.post('/tags', protect, tagFriend);
router.get('/tags', protect, getTags);

export default router;
