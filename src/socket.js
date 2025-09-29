import jwt from 'jsonwebtoken';

export function registerSocketHandlers(io) {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(); // allow public rooms if needed
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch {
      next();
    }
  });

  io.on('connection', (socket) => {
    const uid = socket.userId;
    if (uid) socket.join(`user:${uid}`);

    socket.on('chat:join', (chatId) => {
      socket.join(`chat:${chatId}`);
    });

    socket.on('chat:leave', (chatId) => {
      socket.leave(`chat:${chatId}`);
    });

    // WebRTC signaling relay
    socket.on('webrtc:offer', ({ toUserId, chatId, sdp }) => {
      if (toUserId) io.to(`user:${toUserId}`).emit('webrtc:offer', { fromUserId: uid, chatId, sdp });
    });

    socket.on('webrtc:answer', ({ toUserId, chatId, sdp }) => {
      if (toUserId) io.to(`user:${toUserId}`).emit('webrtc:answer', { fromUserId: uid, chatId, sdp });
    });

    socket.on('webrtc:ice', ({ toUserId, chatId, candidate }) => {
      if (toUserId) io.to(`user:${toUserId}`).emit('webrtc:ice', { fromUserId: uid, chatId, candidate });
    });

    socket.on('disconnect', () => {});
  });
}
