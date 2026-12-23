const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/UserModels');
const { JWT_SECRET } = require('../middleware/authMiddleware');

function signUserToken(user) {
  return jwt.sign(
    {
      id: user._id,
      username: user.username,
      email: user.email,
      namaLengkap: user.namaLengkap,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '1d' }
  );
}

exports.register = async (req, res, next) => {
  try {
    const { namaLengkap, username, email, password, alamat } = req.body;

    if (!namaLengkap || !username || !email || !password) {
      return res.status(400).json({
        message: 'namaLengkap, username, email, dan password wajib diisi.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const created = await User.create({
      namaLengkap,
      username,
      email,
      password: hashedPassword,
      role: 'user',
      alamat,
    });

    const token = signUserToken(created);
    return res.status(201).json({
      message: 'Registrasi berhasil',
      token,
      user: {
        id: created._id,
        namaLengkap: created.namaLengkap,
        username: created.username,
        email: created.email,
        role: created.role,
        alamat: created.alamat,
      },
    });
  } catch (err) {
    return next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        message: 'Username/email dan password wajib diisi.',
      });
    }

    const normalized = String(identifier).trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ username: normalized }, { email: normalized }],
    });

    if (!user) {
      return res.status(401).json({ message: 'Username/email atau password salah.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Username/email atau password salah.' });
    }

    const token = signUserToken(user);
    return res.status(200).json({
      message: 'Login berhasil',
      token,
      user: {
        id: user._id,
        namaLengkap: user.namaLengkap,
        username: user.username,
        email: user.email,
        role: user.role,
        alamat: user.alamat,
      },
    });
  } catch (err) {
    return next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan' });
    }
    return res.status(200).json(user);
  } catch (err) {
    return next(err);
  }
};

exports.ensureDefaultUsers = async () => {
  try {
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (!existingAdmin) {
      const adminPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        namaLengkap: 'Ahmad Andhika Pratama',
        username: 'admin',
        email: 'admin@perpustakaan.local',
        password: adminPassword,
        role: 'admin',
      });
    }

    const existingUser = await User.findOne({ username: 'user' });
    if (!existingUser) {
      const userPassword = await bcrypt.hash('user123', 10);
      await User.create({
        namaLengkap: 'Anggota Perpustakaan',
        username: 'user',
        email: 'user@perpustakaan.local',
        password: userPassword,
        role: 'user',
      });
    }
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
};
