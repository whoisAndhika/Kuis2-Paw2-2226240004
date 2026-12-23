const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'uts-paw2-2226240004-dev-secret-key';

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      message: 'Akses ditolak. Token autentikasi wajib dikirim (Bearer token).',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      message: 'Token tidak valid atau sudah kedaluwarsa.',
    });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Akses ditolak. Operasi ini hanya diperbolehkan untuk role admin.',
    });
  }
  return next();
}

module.exports = {
  JWT_SECRET,
  verifyToken,
  requireAdmin,
};
