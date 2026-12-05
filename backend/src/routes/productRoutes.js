import express from 'express';
import {
  getProducts,
  getProductById,
  getCategories,
  createProduct,
  importProducts,
  updateProduct,
  toggleProductStatus,
  deleteProduct,
} from '../controllers/productController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);

router.post('/import', requireAdmin, importProducts);
router.post('/', requireAdmin, createProduct);
router.put('/:id', requireAdmin, updateProduct);
router.patch('/:id/toggle-status', requireAdmin, toggleProductStatus);
router.delete('/:id', requireAdmin, deleteProduct);

export default router;
