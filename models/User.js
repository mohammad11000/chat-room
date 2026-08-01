const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// یک لیست رنگ ثابت برای اختصاص خودکار به کاربر هنگام ثبت‌نام
const AVATAR_COLORS = [
  '#6C5CE7', '#00B894', '#0984E3', '#E17055',
  '#D63031', '#00CEC9', '#FDCB6E', '#E84393',
];

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'ایمیل الزامی است'],
    unique: true,
    trim: true,
    lowercase: true,
  },
  displayName: {
    type: String,
    required: [true, 'نام نمایشی الزامی است'],
    trim: true,
    minlength: [2, 'نام نمایشی باید حداقل ۲ کاراکتر باشد'],
    maxlength: [20, 'نام نمایشی نباید بیشتر از ۲۰ کاراکتر باشد'],
  },
  password: {
    type: String,
    required: [true, 'رمز عبور الزامی است'],
    minlength: [6, 'رمز عبور باید حداقل ۶ کاراکتر باشد'],
  },
  color: {
    type: String,
    default: () => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
  },
}, {
  timestamps: true,
});

// قبل از ذخیره، رمز عبور رو هش کن (فقط اگر تغییر کرده باشه)
// نکته: دیگه از پارامتر next استفاده نمی‌کنیم؛ چون تابع async هست،
// اگه خطایی throw بشه، Mongoose خودش به‌صورت خودکار می‌گیرتش.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// متد مقایسه رمز عبور وارد شده با رمز هش‌شده در دیتابیس
userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);