import express from 'express';
import {
  getReviews,
  createReview,
  replyReview,
  hideReview,
} from '../controllers/reviewController.js';
import { optionalAuth, requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', getReviews);
router.post('/', optionalAuth, createReview);
router.post('/:id/reply', requireAdmin, replyReview);
router.delete('/:id', requireAdmin, hideReview);

export default router;
