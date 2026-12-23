require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const logger = require('./middleware/logger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const bukuRoutes = require('./routes/BukuRoutes');
const kategoriRoutes = require('./routes/KategoriRoutes');
const authRoutes = require('./routes/AuthRoutes');
const peminjamanRoutes = require('./routes/PeminjamanRoutes');
const { ensureDefaultUsers } = require('./controllers/AuthController');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware global ----------
app.use(logger);

// CORS: mengizinkan origin dari process.env.CORS_ORIGIN (otomatis hapus trailing slash)
const rawCorsOrigin = process.env.CORS_ORIGIN || '*';
const corsOrigin =
  rawCorsOrigin === '*'
    ? '*'
    : rawCorsOrigin
        .split(',')
        .map((o) => o.trim().replace(/\/+$/, ''))
        .filter(Boolean);

app.use(cors({
  origin: corsOrigin,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

// ---------- Route dasar ----------
app.get('/', (req, res) => {
  res.json({
    topik: 'Topik 01. Perpustakaan',
    mahasiswa: 'Ahmad Andhika Pratama (2226240004)',
    daftar_endpoint: [
      'GET /buku',
      'GET /buku?kondisi=baik',
      'GET /buku/:id',
      'POST /buku',
      'PUT /buku/:id',
      'DELETE /buku/:id',
      'GET /kategori',
      'GET /kategori/:id',
      'POST /kategori',
      'PUT /kategori/:id',
      'DELETE /kategori/:id',
    ],
  });
});

// ---------- Route per modul ----------
app.use('/auth', authRoutes);
app.use('/buku', bukuRoutes);
app.use('/kategori', kategoriRoutes);
app.use('/peminjaman', peminjamanRoutes);

// Route untuk mensimulasikan error tak terduga
app.get('/error-uji', () => {
  throw new Error('Kesalahan tak terduga untuk pengujian');
});

// Error handling didaftarkan paling akhir
app.use(notFoundHandler);
app.use(errorHandler);

// Koneksi ke MongoDB dengan process.env.MONGODB_URI
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('MONGODB_URI tidak ditemukan di .env! Silakan isi MONGODB_URI terlebih dahulu.');
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('Terhubung ke MongoDB');
    await ensureDefaultUsers();
    app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Gagal terhubung:', err.message);
    process.exit(1);
  });

module.exports = app;
