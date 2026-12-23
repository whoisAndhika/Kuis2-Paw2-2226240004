const express = require('express');
const router = express.Router();
const peminjamanController = require('../controllers/PeminjamanController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');

router.post('/', verifyToken, peminjamanController.create);
router.get('/saya', verifyToken, peminjamanController.getMine);
router.get('/', verifyToken, requireAdmin, peminjamanController.getAllAdmin);
router.put('/:id/kembali', verifyToken, requireAdmin, peminjamanController.kembalikan);

module.exports = router;
