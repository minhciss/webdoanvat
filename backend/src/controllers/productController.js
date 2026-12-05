import * as productService from '../services/productService.js';

export const getProducts = async (req, res, next) => {
  try {
    const result = await productService.listProducts(req.query);
    return res.json({ success: true, count: result.length, data: result });
  } catch (err) {
    next(err);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    return res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await productService.listCategories();
    return res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const created = await productService.createProduct(req.body, req.user?.email);
    return res.status(201).json({
      success: true,
      message: 'Thêm sản phẩm thành công',
      data: created,
    });
  } catch (err) {
    next(err);
  }
};

export const importProducts = async (req, res, next) => {
  try {
    const items = Array.isArray(req.body) ? req.body : req.body?.products;
    const saved = await productService.importProductsFromExcel(items, req.user?.email);
    return res.status(201).json({
      success: true,
      message: `Đã nhập thành công ${saved.length} món ăn vào CSDL`,
      count: saved.length,
      data: saved,
    });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const updated = await productService.updateProduct(req.params.id, req.body, req.user?.email);
    return res.json({
      success: true,
      message: 'Cập nhật sản phẩm thành công',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const toggleProductStatus = async (req, res, next) => {
  try {
    const updated = await productService.toggleProductStatus(req.params.id, req.user?.email);
    return res.json({
      success: true,
      message: 'Đổi trạng thái món thành công',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await productService.deleteProduct(req.params.id, req.user?.email);
    return res.json({
      success: true,
      message: 'Xóa sản phẩm thành công',
      data: deleted,
    });
  } catch (err) {
    next(err);
  }
};
