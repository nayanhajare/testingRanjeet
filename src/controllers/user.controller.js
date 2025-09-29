import User from '../models/User.js';
import Joi from 'joi';

export async function searchUsers(req, res) {
  const q = (req.query.q || '').trim();
  if (!q) return res.json({ users: [] });
  const users = await User.find({
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
    ],
  })
    .limit(20)
    .select('_id name email avatarUrl');
  res.json({ users });
}

export async function addFriend(req, res) {
  const { userId } = req.body;
  const me = await User.findById(req.user._id);
  if (!me.friends.includes(userId)) me.friends.push(userId);
  await me.save();
  res.json({ ok: true });
}

const tagSchema = Joi.object({ userId: Joi.string().required(), note: Joi.string().allow('') });

export async function tagFriend(req, res) {
  const { error, value } = tagSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });
  const me = await User.findById(req.user._id);
  me.tags.unshift({ user: value.userId, note: value.note || '' });
  await me.save();
  res.json({ tags: me.tags });
}

export async function getTags(req, res) {
  const me = await User.findById(req.user._id).populate('tags.user', '_id name email avatarUrl');
  res.json({ tags: me.tags });
}
