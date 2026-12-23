const mongoose = require('mongoose');

const peminjamanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Peminjam wajib diisi'],
    },
    bukuId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Buku',
      required: [true, 'Buku wajib dipilih'],
    },
    tanggalPinjam: {
      type: Date,
      required: [true, 'Tanggal pinjam wajib diisi'],
      default: Date.now,
    },
    durasiHari: {
      type: Number,
      required: [true, 'Durasi pinjam wajib diisi'],
      min: [1, 'Durasi minimal 1 hari'],
      max: [3, 'Durasi maksimal 3 hari'],
    },
    tanggalKembali: {
      type: Date,
      required: [true, 'Tanggal pengembalian wajib diisi'],
    },
    catatan: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['dipinjam', 'dikembalikan'],
      default: 'dipinjam',
    },
    tanggalDikembalikan: {
      type: Date,
      default: null,
    },
    kondisiKembali: {
      type: String,
      enum: ['baru', 'baik', 'rusak', ''],
      default: '',
    },
    catatanPengembalian: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Peminjaman', peminjamanSchema);
