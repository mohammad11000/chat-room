const Message = require('../models/Message');

// نگهداری کاربران آنلاین در حافظه: socket.id -> { id, username, color }
const onlineUsers = new Map();

function getUserList() {
  // یکتاسازی بر اساس شناسه‌ی کاربر (نه اسم)، چون چند نفر می‌تونن اسم یکسان انتخاب کنن
  const unique = new Map();
  onlineUsers.forEach((u) => unique.set(String(u.id), u));
  return Array.from(unique.values());
}

function initChatSocket(io) {
  io.on('connection', (socket) => {
    const session = socket.request.session;

    if (!session || !session.user) {
      socket.emit('auth error', 'برای اتصال باید وارد حساب کاربری شوید.');
      socket.disconnect(true);
      return;
    }

    const { id, displayName, color } = session.user;
    const username = displayName; // نام نمایشی که در چت دیده می‌شود

    onlineUsers.set(socket.id, { id, username, color });
    io.emit('user list', getUserList());
    socket.broadcast.emit('system message', `${username} به چت پیوست.`);

    // ---------- دریافت پیام جدید ----------
    socket.on('chat message', async (payload) => {
      try {
        const text = String(payload?.text || '').trim();
        if (!text) return;
        if (text.length > 1000) return;

        const message = await Message.create({
          user: id,
          username,
          color,
          text,
          room: 'general',
        });

        io.emit('chat message', {
          user: username,
          color,
          text: message.text,
          time: new Date(message.createdAt).toLocaleTimeString('fa-IR', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
      } catch (err) {
        console.error('خطا در ذخیره پیام:', err);
      }
    });

    // ---------- در حال تایپ ----------
    socket.on('typing', () => {
      socket.broadcast.emit('typing', username);
    });

    socket.on('stop typing', () => {
      socket.broadcast.emit('stop typing');
    });

    // ---------- خروج دستی از چت ----------
    socket.on('leave room', () => {
      socket.disconnect(true);
    });

    // ---------- قطع اتصال ----------
    socket.on('disconnect', () => {
      onlineUsers.delete(socket.id);
      io.emit('user list', getUserList());
      socket.broadcast.emit('system message', `${username} از چت خارج شد.`);
    });
  });
}

module.exports = initChatSocket;