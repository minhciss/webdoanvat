import * as orderService from '../services/orderService.js';

export const getOrders = async (req, res, next) => {
  try {
    const result = await orderService.listOrders(req.query);
    return res.json({ success: true, count: result.length, data: result });
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.params.id);
    return res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const createOrder = async (req, res, next) => {
  try {
    const created = await orderService.createOrder(req.body, req.user || null);
    return res.status(201).json({
      success: true,
      message: 'Đặt hàng thành công',
      data: created,
    });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const updated = await orderService.updateOrderStatus(
      req.params.id,
      req.body,
      req.user?.email
    );
    return res.json({
      success: true,
      message: 'Cập nhật trạng thái đơn hàng thành công',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const cancelOrder = async (req, res, next) => {
  try {
    const updated = await orderService.cancelOrder(
      req.params.id,
      req.body?.reason || 'Khách yêu cầu hủy',
      req.user?.email
    );
    return res.json({
      success: true,
      message: 'Đã hủy đơn hàng và hoàn kho thành công',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const reviewOrder = async (req, res, next) => {
  try {
    const updated = await orderService.reviewOrder(
      req.params.id,
      req.body,
      req.user || null
    );
    return res.json({
      success: true,
      message: 'Đã gửi đánh giá đơn hàng thành công',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};
