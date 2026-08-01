const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { redirectIfAuth } = require('../middleware/auth');

// ---------- صفحه ثبت‌نام ----------
router.get('/register', redirectIfAuth, (req, res) => {
  res.render('register', { error: null });
});

router.post('/register', redirectIfAuth, async (req, res) => {
  try {
    const { email, displayName, password, confirmPassword } = req.body;

    if (!email || !displayName || !password || !confirmPassword) {
      return res.render('register', { error: 'همه فیلدها الزامی هستند.' });
    }

    if (password !== confirmPassword) {
      return res.render('register', { error: 'رمز عبور و تکرار آن یکسان نیستند.' });
    }

    if (password.length < 6) {
      return res.render('register', { error: 'رمز عبور باید حداقل ۶ کاراکتر باشد.' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.render('register', { error: 'این ایمیل قبلاً ثبت‌نام کرده است.' });
    }

    const user = new User({
      email: normalizedEmail,
      displayName: displayName.trim(),
      password,
    });
    await user.save();

    // بعد از ثبت‌نام موفق، کاربر رو مستقیماً لاگین می‌کنیم
    req.session.user = {
      id: user._id,
      displayName: user.displayName,
      color: user.color,
    };

    res.redirect('/chat');
  } catch (err) {
    console.error('خطا در ثبت‌نام:', err);
    res.render('register', { error: 'خطایی رخ داد. دوباره تلاش کنید.' });
  }
});

// ---------- صفحه ورود ----------
router.get('/login', redirectIfAuth, (req, res) => {
  res.render('login', { error: null });
});

router.post('/login', redirectIfAuth, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.render('login', { error: 'ایمیل و رمز عبور را وارد کنید.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.render('login', { error: 'ایمیل یا رمز عبور اشتباه است.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.render('login', { error: 'ایمیل یا رمز عبور اشتباه است.' });
    }

    req.session.user = {
      id: user._id,
      displayName: user.displayName,
      color: user.color,
    };

    res.redirect('/chat');
  } catch (err) {
    console.error('خطا در ورود:', err);
    res.render('login', { error: 'خطایی رخ داد. دوباره تلاش کنید.' });
  }
});

// ---------- خروج ----------
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error('خطا در خروج:', err);
    res.redirect('/login');
  });
});

module.exports = router;