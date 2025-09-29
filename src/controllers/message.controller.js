import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import { checkContent } from '../utils/moderation.js';

export async function listMessages(req, res) {
  const { chatId } = req.params;
  const msgs = await Message.find({ chat: chatId, deletedFor: { $ne: req.user._id } })
    .populate('sender', '_id name')
    .sort('createdAt')
    .limit(200);
  res.json({ messages: msgs });
}

export async function sendMessage(req, res) {
  const { chatId } = req.params;
  const { content = '', type = 'text', mediaUrl, isViewOnce = false } = req.body;
  const chat = await Chat.findById(chatId);
  if (!chat) return res.status(404).json({ message: 'Chat not found' });
  if (!chat.participants.some((p) => p.toString() === req.user._id.toString()))
    return res.status(403).json({ message: 'Not in chat' });

  // Content moderation for text content
  let moderation = { flagged: false };
  if (type === 'text' && content) {
    moderation = checkContent(content);
  }

  const msg = await Message.create({ chat: chatId, sender: req.user._id, content, type, mediaUrl, isViewOnce });
  chat.lastMessage = msg._id;
  await chat.save();
  const populated = await Message.findById(msg._id).populate('sender', '_id name');

  // Socket broadcast via io injected in req
  req.io.to(`chat:${chatId}`).emit('message:new', { message: populated });

  // If flagged and it's a group, alert admins
  if (moderation.flagged && chat.isGroup && Array.isArray(chat.admins) && chat.admins.length) {
    for (const adminId of chat.admins) {
      req.io.to(`user:${adminId}`).emit('moderation:alert', {
        chatId,
        reason: moderation.reason || 'Flagged content',
        messageId: msg._id,
      });
    }
  }

  res.status(201).json({ message: populated });
}

export async function markViewOnce(req, res) {
  const { messageId } = req.params;
  const msg = await Message.findById(messageId);
  if (!msg) return res.status(404).json({ message: 'Message not found' });
  const uid = req.user._id.toString();
  if (!msg.viewedBy.some((v) => v.toString() === uid)) msg.viewedBy.push(uid);
  await msg.save();
  res.json({ ok: true });
}

export async function redactViewedOnce(req, res) {
  const { chatId } = req.params;
  const uid = req.user._id.toString();
  // Return messages for client with view-once redacted if viewed
  const msgs = await Message.find({ chat: chatId, deletedFor: { $ne: uid } })
    .populate('sender', '_id name')
    .sort('createdAt')
    .limit(200);
  const redacted = msgs.map((m) => {
    if (m.isViewOnce && m.viewedBy.some((v) => v.toString() === uid)) {
      return { ...m.toObject(), content: '**', mediaUrl: undefined };
    }
    return m;
  });
  res.json({ messages: redacted });
}
