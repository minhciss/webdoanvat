import express from 'express';
import {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  reviewOrder,
} from '../controllers/orderController.js';
import { optionalAuth, requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', getOrders);
router.get('/:id', getOrderById);
router.post('/', optionalAuth, createOrder);
router.patch('/:id/status', requireAdmin, updateOrderStatus);
router.post('/:id/cancel', optionalAuth, cancelOrder);
router.post('/:id/review', optionalAuth, reviewOrder);

export default router;
