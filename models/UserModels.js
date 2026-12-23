const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    namaLengkap: {
      type: String,
      required: [true, 'Nama lengkap wajib diisi'],
      trim: true,
    },
    username: {
      type: String,
      required: [true, 'Username wajib diisi'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: [true, 'Email wajib diisi'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Password wajib diisi'],
      minlength: [6, 'Password minimal 6 karakter'],
    },
    role: {
      type: String,
      enum: ['admin', 'user'],
      default: 'user',
    },
    alamat: {
      jalan: { type: String, trim: true },
      kota: { type: String, trim: true },
      provinsi: { type: String, trim: true },
      kodePos: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
