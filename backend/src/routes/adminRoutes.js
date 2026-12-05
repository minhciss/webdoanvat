import express from 'express';
import {
  getDashboardStats,
  getFinancialReports,
  getPeriodReport,
  getTopProductsReport,
  getAuditLogs,
} from '../controllers/adminController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(requireAdmin);
router.get('/stats', getDashboardStats);
router.get('/reports/financial', getFinancialReports);
router.get('/reports/period', getPeriodReport);
router.get('/reports/products', getTopProductsReport);
router.get('/logs', getAuditLogs);

export default router;
