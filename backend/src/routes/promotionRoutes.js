import express from 'express';
import {
  getPromotions,
  addProductPromo,
  updateProductPromo,
  toggleProductPromoStatus,
  deleteProductPromo,
  toggleProductInPromo,
  upsertProductInPromo,
  removeProductFromPromo,
  createInvoiceTier,
  updateInvoiceTier,
  deleteInvoiceTier,
  toggleInvoiceTier,
  createSingleUseCampaign,
  toggleSingleUseCampaignStatus,
  deleteSingleUseCampaign,
  addSingleUseVoucher,
  deleteSingleUseVoucher,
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
router.put('/product/:id/items/:productId', requireAdmin, upsertProductInPromo);
router.delete('/product/:id/items/:productId', requireAdmin, removeProductFromPromo);

router.post('/tiers', requireAdmin, createInvoiceTier);
router.put('/tiers/:id', requireAdmin, updateInvoiceTier);
router.delete('/tiers/:id', requireAdmin, deleteInvoiceTier);
router.patch('/tiers/:id/toggle', requireAdmin, toggleInvoiceTier);

router.post('/campaigns', requireAdmin, createSingleUseCampaign);
router.patch('/campaigns/:id/toggle', requireAdmin, toggleSingleUseCampaignStatus);
router.delete('/campaigns/:id', requireAdmin, deleteSingleUseCampaign);
router.post('/campaigns/:id/vouchers', requireAdmin, addSingleUseVoucher);
router.delete('/campaigns/:id/vouchers/:code', requireAdmin, deleteSingleUseVoucher);
router.patch('/campaigns/:id/vouchers/:code/toggle', requireAdmin, toggleSingleUseVoucher);

export default router;
