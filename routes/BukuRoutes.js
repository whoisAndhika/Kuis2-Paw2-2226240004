const express = require('express');
const router = express.Router();
const bukuController = require('../controllers/BukuController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');

router.get('/', bukuController.getAll);
router.get('/:id', bukuController.getById);
router.post('/', verifyToken, requireAdmin, bukuController.create);
router.put('/:id', verifyToken, requireAdmin, bukuController.update);
router.delete('/:id', verifyToken, requireAdmin, bukuController.remove);

module.exports = router;
