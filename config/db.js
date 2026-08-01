const mongoose = require('mongoose');

async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error('MONGODB_URI در فایل .env تعریف نشده است.');
    }

    await mongoose.connect(uri);
    console.log('✅ اتصال به MongoDB با موفقیت برقرار شد.');
  } catch (err) {
    console.error('❌ خطا در اتصال به MongoDB:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;