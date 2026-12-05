import express from 'express';
import {
  getVouchers,
  checkVoucher,
  createVoucher,
  deleteVoucher,
} from '../controllers/voucherController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', getVouchers);
router.post('/check', checkVoucher);
router.post('/', requireAdmin, createVoucher);
router.delete('/:code', requireAdmin, deleteVoucher);

export default router;
