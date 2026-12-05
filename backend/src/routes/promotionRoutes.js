import express from 'express';
import {
  getPromotions,
  addProductPromo,
  updateProductPromo,
  toggleProductPromoStatus,
  deleteProductPromo,
  toggleProductInPromo,
  updateInvoiceTier,
  toggleInvoiceTier,
  createSingleUseCampaign,
  deleteSingleUseCampaign,
  toggleSingleUseVoucher,
} from '../controllers/voucherController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', getPromotions);

router.post('/product', requireAdmin, addProductPromo);
router.put('/product/:id', requireAdmin, updateProductPromo);
router.patch('/product/:id/toggle', requireAdmin, toggleProductPromoStatus);
router.delete('/product/:id', requireAdmin, deleteProductPromo);
router.post('/product/:id/items/:productId', requireAdmin, toggleProductInPromo);

router.put('/tiers/:id', requireAdmin, updateInvoiceTier);
router.patch('/tiers/:id/toggle', requireAdmin, toggleInvoiceTier);

router.post('/campaigns', requireAdmin, createSingleUseCampaign);
router.delete('/campaigns/:id', requireAdmin, deleteSingleUseCampaign);
router.patch('/campaigns/:id/vouchers/:code/toggle', requireAdmin, toggleSingleUseVoucher);

export default router;
