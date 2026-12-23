const Buku = require('../models/BukuModels');

exports.create = async (req, res, next) => {
  try {
    // Hanya field dari tabel topik yang diterima dari body; field lain diabaikan
    const { isbn, judul, stok, kondisi, penerbit, kategoriId } = req.body;
    const baru = await Buku.create({
      isbn,
      judul,
      stok,
      kondisi,
      penerbit,
      kategoriId,
    });
    res.status(201).json(baru);
  } catch (err) {
    next(err);
  }
};

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.getAll = async (req, res, next) => {
  try {
    const filter = {};
    const andConditions = [];

    // Pencarian bebas (judul atau isbn, case-insensitive)
    if (req.query.q !== undefined && String(req.query.q).trim() !== '') {
      const regex = new RegExp(escapeRegex(String(req.query.q).trim()), 'i');
      andConditions.push({ $or: [{ judul: regex }, { isbn: regex }] });
    }

    // Filter dengan query parameter (contoh: GET /buku?kondisi=baik)
    if (req.query.kondisi !== undefined && String(req.query.kondisi).trim() !== '') {
      filter.kondisi = req.query.kondisi;
    }
    if (req.query.isbn !== undefined && String(req.query.isbn).trim() !== '') {
      filter.isbn = new RegExp(escapeRegex(String(req.query.isbn).trim()), 'i');
    }
    if (req.query.judul !== undefined && String(req.query.judul).trim() !== '') {
      filter.judul = new RegExp(escapeRegex(String(req.query.judul).trim()), 'i');
    }
    if (req.query.kategoriId !== undefined && String(req.query.kategoriId).trim() !== '') {
      filter.kategoriId = req.query.kategoriId;
    }

    // Filter ketersediaan: ada (stok > 0 dan kondisi bukan rusak) vs tidak ada
    if (req.query.tersedia === 'true') {
      andConditions.push({ stok: { $gt: 0 }, kondisi: { $ne: 'rusak' } });
    } else if (req.query.tersedia === 'false') {
      andConditions.push({ $or: [{ stok: { $lte: 0 } }, { kondisi: 'rusak' }] });
    }

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    let query = Buku.find(filter).populate('kategoriId', 'kode nama');

    // Sorting jika parameter sort dikirim, diurutkan menaik (1)
    if (req.query.sort) {
      query = query.sort({ [req.query.sort]: 1 });
    }

    const data = await query.exec();
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    // kategoriId di-populate (memuat kode dan nama). ID tidak ada: 404. ID salah format: 400
    const data = await Buku.findById(req.params.id).populate('kategoriId', 'kode nama');
    if (!data) {
      const err = new Error(`Buku dengan id ${req.params.id} tidak ditemukan`);
      err.status = 404;
      return next(err);
    }
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const allowedFields = ['isbn', 'judul', 'stok', 'kondisi', 'penerbit', 'kategoriId'];
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([field]) => allowedFields.includes(field))
    );

    const data = await Buku.findByIdAndUpdate(
      req.params.id,
      updates,
      { returnDocument: 'after', runValidators: true }
    ).populate('kategoriId', 'kode nama');

    if (!data) {
      const err = new Error(`Buku dengan id ${req.params.id} tidak ditemukan`);
      err.status = 404;
      return next(err);
    }

    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const data = await Buku.findByIdAndDelete(req.params.id);
    if (!data) {
      const err = new Error(`Buku dengan id ${req.params.id} tidak ditemukan`);
      err.status = 404;
      return next(err);
    }
    res.status(200).json({ message: 'Buku berhasil dihapus' });
  } catch (err) {
    next(err);
  }
};
