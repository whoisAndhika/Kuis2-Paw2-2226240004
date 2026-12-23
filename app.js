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
const { ensureDefaultCatalog } = require('./seed');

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

// Jika dipanggil lewat /api/* (proxy atau Vercel), hapus prefix /api
app.use((req, _res, next) => {
  if (req.url === '/api') {
    req.url = '/';
  } else if (req.url.startsWith('/api/')) {
    req.url = req.url.slice(4);
  }
  next();
});

let dbConnectPromise = null;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    const err = new Error('MONGODB_URI belum diisi di Environment Variables Vercel.');
    err.status = 503;
    throw err;
  }
  if (!dbConnectPromise) {
    dbConnectPromise = mongoose
      .connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .then(async () => {
        console.log('Terhubung ke MongoDB');
        await ensureDefaultUsers();
        await ensureDefaultCatalog();
      })
      .catch((err) => {
        dbConnectPromise = null;
        const dbErr = new Error(`Gagal terhubung ke MongoDB: ${err.message}`);
        dbErr.status = 503;
        throw dbErr;
      });
  }
  await dbConnectPromise;
}

app.use(async (_req, _res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (err) {
    next(err);
  }
});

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

if (require.main === module) {
  connectDatabase()
    .then(() => {
      app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
    })
    .catch((err) => {
      console.error('Gagal terhubung:', err.message);
      process.exit(1);
    });
}

module.exports = app;
