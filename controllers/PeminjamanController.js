const Peminjaman = require('../models/PeminjamanModels');
const Buku = require('../models/BukuModels');

exports.create = async (req, res, next) => {
  try {
    const { bukuId, tanggalPinjam, durasiHari, catatan } = req.body;

    if (!bukuId) {
      return res.status(400).json({ message: 'Silakan pilih buku yang ingin dipinjam.' });
    }

    const durasi = Number(durasiHari || 3);
    if (Number.isNaN(durasi) || durasi < 1 || durasi > 3) {
      return res.status(400).json({ message: 'Durasi pinjam harus antara 1 hingga 3 hari.' });
    }

    const startDate = tanggalPinjam ? new Date(tanggalPinjam) : new Date();
    if (Number.isNaN(startDate.getTime())) {
      return res.status(400).json({ message: 'Format tanggal pinjam tidak valid.' });
    }

    const returnDate = new Date(startDate);
    returnDate.setDate(returnDate.getDate() + durasi);

    // Kurangi stok secara atomik hanya jika stok > 0 dan kondisi bukan rusak
    const buku = await Buku.findOneAndUpdate(
      { _id: bukuId, stok: { $gt: 0 }, kondisi: { $ne: 'rusak' } },
      { $inc: { stok: -1 } },
      { returnDocument: 'after' }
    );

    if (!buku) {
      const existing = await Buku.findById(bukuId);
      if (!existing) {
        return res.status(404).json({ message: 'Buku tidak ditemukan.' });
      }
      if ((existing.kondisi || '').toLowerCase() === 'rusak') {
        return res.status(400).json({ message: 'Buku dalam kondisi rusak dan tidak dapat dipinjam.' });
      }
      return res.status(400).json({ message: 'Stok buku sedang habis (tidak tersedia).' });
    }

    const record = await Peminjaman.create({
      userId: req.user.id,
      bukuId: buku._id,
      tanggalPinjam: startDate,
      durasiHari: durasi,
      tanggalKembali: returnDate,
      catatan: catatan ? String(catatan).trim() : '',
      status: 'dipinjam',
    });

    const populated = await Peminjaman.findById(record._id)
      .populate('userId', 'namaLengkap username email alamat')
      .populate('bukuId', 'isbn judul stok kondisi');

    return res.status(201).json(populated);
  } catch (err) {
    return next(err);
  }
};

exports.getMine = async (req, res, next) => {
  try {
    const data = await Peminjaman.find({ userId: req.user.id })
      .populate({
        path: 'bukuId',
        select: 'isbn judul kondisi kategoriId penerbit',
        populate: { path: 'kategoriId', select: 'kode nama' },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
};

exports.getAllAdmin = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && ['dipinjam', 'dikembalikan'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.kondisiKembali && ['baru', 'baik', 'rusak'].includes(req.query.kondisiKembali)) {
      filter.kondisiKembali = req.query.kondisiKembali;
    }

    let data = await Peminjaman.find(filter)
      .populate('userId', 'namaLengkap username email alamat role')
      .populate({
        path: 'bukuId',
        select: 'isbn judul stok kondisi kategoriId',
        populate: { path: 'kategoriId', select: 'kode nama' },
      })
      .sort({ createdAt: -1 });

    const q = req.query.q ? String(req.query.q).trim().toLowerCase() : '';
    if (q) {
      data = data.filter((item) => {
        const u = item.userId || {};
        const b = item.bukuId || {};
        const alamatStr = [u.alamat?.jalan, u.alamat?.kota, u.alamat?.provinsi]
          .filter(Boolean)
          .join(' ');
        const haystack = [
          u.namaLengkap,
          u.username,
          u.email,
          alamatStr,
          b.judul,
          b.isbn,
          item.catatan,
          item.kondisiKembali,
          item.catatanPengembalian,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
};

exports.kembalikan = async (req, res, next) => {
  try {
    const record = await Peminjaman.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Data peminjaman tidak ditemukan.' });
    }

    if (record.status === 'dikembalikan') {
      return res.status(400).json({ message: 'Buku ini sudah dikembalikan sebelumnya.' });
    }

    const rawKondisi = String(req.body?.kondisiKembali || 'baik').trim().toLowerCase();
    if (!['baru', 'baik', 'rusak'].includes(rawKondisi)) {
      return res.status(400).json({
        message: 'Kondisi pengembalian tidak valid (pilih: baru, baik, atau rusak).',
      });
    }

    const catatanPengembalian = req.body?.catatanPengembalian
      ? String(req.body.catatanPengembalian).trim()
      : '';

    record.status = 'dikembalikan';
    record.tanggalDikembalikan = new Date();
    record.kondisiKembali = rawKondisi;
    record.catatanPengembalian = catatanPengembalian;
    await record.save();

    const bukuUpdate = { $inc: { stok: 1 } };
    if (rawKondisi === 'rusak') {
      bukuUpdate.$set = { kondisi: 'rusak' };
    }
    await Buku.findByIdAndUpdate(record.bukuId, bukuUpdate);

    const populated = await Peminjaman.findById(record._id)
      .populate('userId', 'namaLengkap username email alamat')
      .populate('bukuId', 'isbn judul stok kondisi');

    return res.status(200).json(populated);
  } catch (err) {
    return next(err);
  }
};
