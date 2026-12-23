const express = require('express');
const router = express.Router();
const kategoriController = require('../controllers/KategoriController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');

router.get('/', kategoriController.getAll);
router.get('/:id', kategoriController.getById);
router.post('/', verifyToken, requireAdmin, kategoriController.create);
router.put('/:id', verifyToken, requireAdmin, kategoriController.update);
router.delete('/:id', verifyToken, requireAdmin, kategoriController.remove);

module.exports = router;
