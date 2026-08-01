const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { requireAuth } = require('../middleware/auth');

router.get('/chat', requireAuth, async (req, res) => {
  try {
    // ۵۰ پیام آخر رو از دیتابیس می‌گیریم و به ترتیب زمانی درست می‌چینیم
    const lastMessages = await Message.find({ room: 'general' })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const messages = lastMessages.reverse().map((msg) => ({
      user: msg.username,
      color: msg.color,
      text: msg.text,
      time: new Date(msg.createdAt).toLocaleTimeString('fa-IR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));

    res.render('chat', {
      username: req.session.user.displayName,
      color: req.session.user.color,
      roomName: 'اتاق عمومی',
      messages,
    });
  } catch (err) {
    console.error('خطا در بارگذاری چت:', err);
    res.status(500).send('خطایی در بارگذاری صفحه چت رخ داد.');
  }
});

module.exports = router;