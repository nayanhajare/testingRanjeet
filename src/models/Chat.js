import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    isGroup: { type: Boolean, default: false },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
    admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
    public: { type: Boolean, default: false },
    inviteCode: { type: String, index: true },
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Chat', chatSchema);
