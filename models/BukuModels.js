const mongoose = require('mongoose');

const penerbitSchema = new mongoose.Schema(
  {
    nama: { type: String, trim: true },
    kota: { type: String, trim: true },
  },
  { _id: false }
);

const bukuSchema = new mongoose.Schema({
  isbn: {
    type: String,
    required: [true, 'ISBN wajib diisi'],
    unique: true,
    trim: true,
  },
  judul: {
    type: String,
    required: [true, 'Judul buku wajib diisi'],
    trim: true,
  },
  stok: {
    type: Number,
    required: [true, 'Stok buku wajib diisi'],
    min: [0, 'Stok minimal 0'],
  },
  kondisi: {
    type: String,
    required: [true, 'Kondisi buku wajib diisi'],
    trim: true,
  },
  penerbit: { type: penerbitSchema },
  kategoriId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Kategori',
    required: [true, 'Kategori wajib dipilih'],
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Buku', bukuSchema);
