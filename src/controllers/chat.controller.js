import { v4 as uuidv4 } from 'uuid';
import Chat from '../models/Chat.js';
// import Message from '../models/Message.js';

export async function createDirectChat(req, res) {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ message: 'userId required' });
  let chat = await Chat.findOne({ isGroup: false, participants: { $all: [req.user._id, userId] } });
  if (!chat) {
    chat = await Chat.create({ isGroup: false, participants: [req.user._id, userId] });
  }
  chat = await chat.populate('participants', '_id name email avatarUrl');
  res.status(201).json({ chat });
}

export async function createGroup(req, res) {
  const { name, participantIds = [], public: isPublic = false } = req.body;
  if (!name) return res.status(400).json({ message: 'name required' });
  const participants = Array.from(new Set([req.user._id.toString(), ...participantIds]));
  const chat = await Chat.create({
    name,
    isGroup: true,
    participants,
    admins: [req.user._id],
    public: !!isPublic,
    inviteCode: uuidv4(),
  });
  const populated = await Chat.findById(chat._id).populate('participants', '_id name email avatarUrl');
  res.status(201).json({ chat: populated });
}

export async function myChats(req, res) {
  const chats = await Chat.find({ participants: req.user._id })
    .populate('participants', '_id name email avatarUrl')
    .populate({ path: 'lastMessage', populate: { path: 'sender', select: '_id name' } })
    .sort('-updatedAt');
  res.json({ chats });
}

export async function addParticipant(req, res) {
  const { chatId } = req.params;
  const { userId } = req.body;
  const chat = await Chat.findById(chatId);
  if (!chat) return res.status(404).json({ message: 'Chat not found' });
  if (!chat.admins.some((a) => a.toString() === req.user._id.toString()))
    return res.status(403).json({ message: 'Admin only' });
  if (!chat.participants.some((p) => p.toString() === userId)) chat.participants.push(userId);
  await chat.save();
  const populated = await Chat.findById(chatId).populate('participants', '_id name email avatarUrl');
  res.json({ chat: populated });
}

export async function removeParticipant(req, res) {
  const { chatId } = req.params;
  const { userId } = req.body;
  const chat = await Chat.findById(chatId);
  if (!chat) return res.status(404).json({ message: 'Chat not found' });
  if (!chat.admins.some((a) => a.toString() === req.user._id.toString()))
    return res.status(403).json({ message: 'Admin only' });
  chat.participants = chat.participants.filter((p) => p.toString() !== userId);
  chat.admins = chat.admins.filter((a) => a.toString() !== userId);
  await chat.save();
  res.json({ ok: true });
}

export async function makeAdmin(req, res) {
  const { chatId } = req.params;
  const { userId } = req.body;
  const chat = await Chat.findById(chatId);
  if (!chat) return res.status(404).json({ message: 'Chat not found' });
  if (!chat.admins.some((a) => a.toString() === req.user._id.toString()))
    return res.status(403).json({ message: 'Admin only' });
  if (!chat.admins.some((a) => a.toString() === userId)) chat.admins.push(userId);
  await chat.save();
  res.json({ chat });
}

export async function generateInvite(req, res) {
  const { chatId } = req.params;
  const chat = await Chat.findById(chatId);
  if (!chat) return res.status(404).json({ message: 'Chat not found' });
  if (!chat.admins.some((a) => a.toString() === req.user._id.toString()))
    return res.status(403).json({ message: 'Admin only' });
  chat.inviteCode = uuidv4();
  await chat.save();
  res.json({ inviteCode: chat.inviteCode });
}

export async function joinByCode(req, res) {
  const { code } = req.params;
  const chat = await Chat.findOne({ inviteCode: code });
  if (!chat) return res.status(404).json({ message: 'Invalid code' });
  const uid = req.user._id.toString();
  if (!chat.participants.some((p) => p.toString() === uid)) chat.participants.push(uid);
  await chat.save();
  const populated = await Chat.findById(chat._id).populate('participants', '_id name email avatarUrl');
  res.json({ chat: populated });
}
