import * as voucherService from '../services/voucherService.js';

export const getVouchers = async (req, res, next) => {
  try {
    const list = await voucherService.listVouchers();
    return res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    next(err);
  }
};

export const checkVoucher = async (req, res, next) => {
  try {
    const voucher = await voucherService.validateVoucher(req.body);
    return res.json({
      success: true,
      message: 'Áp dụng mã giảm giá thành công',
      data: voucher,
    });
  } catch (err) {
    next(err);
  }
};

export const createVoucher = async (req, res, next) => {
  try {
    const created = await voucherService.createVoucher(req.body, req.user?.email);
    return res.status(201).json({
      success: true,
      message: 'Tạo voucher thành công',
      data: created,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteVoucher = async (req, res, next) => {
  try {
    const deleted = await voucherService.removeVoucher(req.params.code, req.user?.email);
    return res.json({ success: true, message: 'Xóa voucher thành công', data: deleted });
  } catch (err) {
    next(err);
  }
};

export const getPromotions = async (req, res, next) => {
  try {
    const data = await voucherService.getAllPromotions();
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const addProductPromo = async (req, res, next) => {
  try {
    const data = await voucherService.createProductPromotion(req.body, req.user?.email);
    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const updateProductPromo = async (req, res, next) => {
  try {
    const data = await voucherService.updateProductPromotion(req.params.id, req.body, req.user?.email);
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const toggleProductPromoStatus = async (req, res, next) => {
  try {
    const data = await voucherService.toggleProductPromotionStatus(req.params.id, req.user?.email);
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const deleteProductPromo = async (req, res, next) => {
  try {
    await voucherService.deleteProductPromotion(req.params.id, req.user?.email);
    return res.json({ success: true, message: 'Đã xóa CTKM' });
  } catch (err) {
    next(err);
  }
};

export const toggleProductInPromo = async (req, res, next) => {
  try {
    const data = await voucherService.toggleProductInPromotion(
      req.params.id,
      req.params.productId,
      req.body || {}
    );
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const upsertProductInPromo = async (req, res, next) => {
  try {
    const data = await voucherService.upsertProductInPromotion(
      req.params.id,
      req.params.productId,
      req.body || {},
      req.user?.email
    );
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const removeProductFromPromo = async (req, res, next) => {
  try {
    const data = await voucherService.removeProductFromPromotion(
      req.params.id,
      req.params.productId,
      req.user?.email
    );
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const createInvoiceTier = async (req, res, next) => {
  try {
    const data = await voucherService.createInvoiceTier(req.body, req.user?.email);
    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const updateInvoiceTier = async (req, res, next) => {
  try {
    const data = await voucherService.updateInvoiceTier(req.params.id, req.body, req.user?.email);
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const deleteInvoiceTier = async (req, res, next) => {
  try {
    await voucherService.deleteInvoiceTier(req.params.id, req.user?.email);
    return res.json({ success: true, message: 'Đã xóa mức giảm hóa đơn' });
  } catch (err) {
    next(err);
  }
};

export const toggleInvoiceTier = async (req, res, next) => {
  try {
    const data = await voucherService.toggleInvoiceTier(req.params.id, req.user?.email);
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const createSingleUseCampaign = async (req, res, next) => {
  try {
    const data = await voucherService.createSingleUseCampaign(req.body, req.user?.email);
    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const toggleSingleUseCampaignStatus = async (req, res, next) => {
  try {
    const data = await voucherService.toggleSingleUseCampaignStatus(req.params.id, req.user?.email);
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const deleteSingleUseCampaign = async (req, res, next) => {
  try {
    await voucherService.deleteSingleUseCampaign(req.params.id, req.user?.email);
    return res.json({ success: true, message: 'Đã xóa chiến dịch voucher 1 lần' });
  } catch (err) {
    next(err);
  }
};

export const addSingleUseVoucher = async (req, res, next) => {
  try {
    const data = await voucherService.addSingleUseVoucher(
      req.params.id,
      req.body,
      req.user?.email
    );
    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const deleteSingleUseVoucher = async (req, res, next) => {
  try {
    await voucherService.deleteSingleUseVoucher(
      req.params.id,
      req.params.code,
      req.user?.email
    );
    return res.json({ success: true, message: 'Đã xóa mã voucher 1 lần' });
  } catch (err) {
    next(err);
  }
};

export const toggleSingleUseVoucher = async (req, res, next) => {
  try {
    const data = await voucherService.toggleSingleUseVoucher(req.params.id, req.params.code);
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};
