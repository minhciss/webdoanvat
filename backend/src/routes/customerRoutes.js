import express from 'express';
import {
  getCustomers,
  createCustomer,
  updateCustomer,
  toggleCustomerStatus,
  adjustCustomerPoints,
  deleteCustomer,
} from '../controllers/customerController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(requireAdmin);
router.get('/', getCustomers);
router.post('/', createCustomer);
router.put('/:id', updateCustomer);
router.patch('/:id/toggle-status', toggleCustomerStatus);
router.patch('/:id/points', adjustCustomerPoints);
router.delete('/:id', deleteCustomer);

export default router;
