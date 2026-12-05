import * as customerService from '../services/customerService.js';

export const getCustomers = async (req, res, next) => {
  try {
    const data = await customerService.listCustomers();
    return res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

export const createCustomer = async (req, res, next) => {
  try {
    const data = await customerService.createCustomer(req.body, req.user?.email);
    return res.status(201).json({ success: true, message: 'Thêm khách hàng thành công', data });
  } catch (err) {
    next(err);
  }
};

export const updateCustomer = async (req, res, next) => {
  try {
    const data = await customerService.updateCustomer(req.params.id, req.body, req.user?.email);
    return res.json({ success: true, message: 'Cập nhật khách hàng thành công', data });
  } catch (err) {
    next(err);
  }
};

export const toggleCustomerStatus = async (req, res, next) => {
  try {
    const data = await customerService.toggleCustomerStatus(req.params.id, req.user?.email);
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const adjustCustomerPoints = async (req, res, next) => {
  try {
    const data = await customerService.adjustCustomerPoints(
      req.params.id,
      req.body,
      req.user?.email
    );
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const deleteCustomer = async (req, res, next) => {
  try {
    const data = await customerService.deleteCustomer(req.params.id, req.user?.email);
    return res.json({ success: true, message: 'Xóa khách hàng thành công', data });
  } catch (err) {
    next(err);
  }
};
