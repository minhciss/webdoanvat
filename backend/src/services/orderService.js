import * as orderDao from '../dao/orderDao.js';
import * as voucherDao from '../dao/voucherDao.js';
import * as voucherService from './voucherService.js';
import * as reviewDao from '../dao/reviewDao.js';

function formatCurrentTimestamp() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`;
}

export async function listOrders(query) {
  return orderDao.findAll(query);
}

export async function getOrderById(id) {
  const order = await orderDao.findById(id);
  if (!order) {
    const err = new Error('Không tìm thấy đơn hàng');
    err.statusCode = 404;
    throw err;
  }
  return order;
}

export async function createOrder(payload, authUser = null) {
  const {
    customerName,
    customerPhone,
    shippingAddress,
    items,
    paymentMethod,
    voucherCode,
    note,
    userId,
  } = payload;

  if (!customerName || !customerPhone || !shippingAddress || !Array.isArray(items) || items.length === 0) {
    const err = new Error('Vui lòng cung cấp đủ thông tin nhận hàng và danh sách món ăn');
    err.statusCode = 400;
    throw err;
  }

  // Tính tạm tính đồ ăn từ items
  const cartSubtotal = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );
  const shippingFee = cartSubtotal > 0 ? (cartSubtotal >= 250000 ? 0 : 20000) : 0;

  // 1. Áp dụng tự động Chiết khấu CTKM Mức Hóa Đơn cao nhất đang kích hoạt
  const [tiers, promotions] = await Promise.all([
    voucherDao.findInvoiceTiers(),
    voucherDao.findProductPromotions(),
  ]);
  const todayYmd = voucherService.getTodayYMD();
  const promoMap = new Map(promotions.map((p) => [p.id, p]));

  const isTierEligible = (t) => {
    if (!t.active || cartSubtotal < t.minOrder) return false;
    if (!t.promoId) return true;
    const parent = promoMap.get(t.promoId);
    if (!parent || parent.status !== 'active') return false;
    if (parent.startDate && todayYmd < parent.startDate) return false;
    if (parent.endDate && todayYmd > parent.endDate) return false;
    return true;
  };

  const calcTierDiscount = (t) => {
    if (t.discountType === 'percent') {
      const raw = Math.round((cartSubtotal * t.discountValue) / 100);
      return Math.min(cartSubtotal, t.maxDiscount ? Math.min(raw, t.maxDiscount) : raw);
    }
    return Math.min(cartSubtotal, t.discountValue);
  };

  const matchedTier = tiers
    .filter(isTierEligible)
    .sort((a, b) => calcTierDiscount(b) - calcTierDiscount(a) || b.minOrder - a.minOrder)[0];

  const promoDiscount = matchedTier ? calcTierDiscount(matchedTier) : 0;

  // 2. Xác thực Voucher (nếu khách có nhập mã, kiểm tra hạn dùng + điều kiện đơn tối thiểu)
  let voucherSubtotalDiscount = 0;
  let voucherShippingDiscount = 0;
  let cleanVoucherCode = null;
  let isSingleUseVoucher = false;

  if (voucherCode && String(voucherCode).trim()) {
    const validatedVoucher = await voucherService.validateVoucher({
      code: voucherCode,
      orderTotal: cartSubtotal,
    });
    cleanVoucherCode = validatedVoucher.code;
    isSingleUseVoucher = Boolean(validatedVoucher.isSingleUse);
    if (validatedVoucher.type === 'shipping') {
      voucherShippingDiscount = Math.min(shippingFee, validatedVoucher.discount);
    } else {
      voucherSubtotalDiscount = validatedVoucher.discount;
    }
  }

  const subtotalDiscountTotal = Math.min(cartSubtotal, promoDiscount + voucherSubtotalDiscount);
  const totalDiscountAmount = subtotalDiscountTotal + voucherShippingDiscount;
  const computedTotalAmount = Math.max(0, cartSubtotal + shippingFee - totalDiscountAmount);

  const orderId = `AV-${Math.floor(10000 + Math.random() * 90000)}`;
  const created = await orderDao.createOrderTransactional({
    id: orderId,
    userId: authUser?.id || userId || null,
    customerName: String(customerName).trim(),
    customerPhone: String(customerPhone).trim(),
    shippingAddress: String(shippingAddress).trim(),
    orderDate: formatCurrentTimestamp(),
    paymentMethod: paymentMethod || 'vietqr',
    shippingFee,
    discountAmount: totalDiscountAmount,
    promoDiscount,
    promoTitle: matchedTier ? matchedTier.title : null,
    matchedTierId: matchedTier ? matchedTier.id : null,
    voucherCode: cleanVoucherCode,
    isSingleUseVoucher,
    totalAmount: computedTotalAmount,
    note: String(note || '').trim(),
    items,
    actorEmail: authUser?.email || String(customerName).trim(),
  });

  return created;
}

export async function updateOrderStatus(orderId, { status, paymentStatus, reason }, actorEmail) {
  const validStatuses = ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'];
  if (status && !validStatuses.includes(status)) {
    const err = new Error('Trạng thái đơn hàng không hợp lệ');
    err.statusCode = 400;
    throw err;
  }

  const updated = await orderDao.updateStatusTransactional(orderId, {
    status,
    paymentStatus,
    reason,
    actorEmail,
  });
  if (!updated) {
    const err = new Error('Không tìm thấy đơn hàng');
    err.statusCode = 404;
    throw err;
  }
  return updated;
}

export async function cancelOrder(orderId, reason = 'Khách yêu cầu hủy', actorEmail) {
  return updateOrderStatus(orderId, { status: 'cancelled', reason }, actorEmail);
}

export async function reviewOrder(orderId, { rating, comment }, authUser = null) {
  const order = await getOrderById(orderId);
  const cleanComment = String(comment || '').trim() || 'Món ăn rất ngon, hương vị chuẩn quán!';
  const numRating = Math.min(5, Math.max(1, Number(rating) || 5));

  for (const item of order.items || []) {
    await reviewDao.createReview({
      productId: item.id,
      productName: item.name,
      userId: authUser?.id || (order.userId !== 'GUEST' ? order.userId : null),
      userName: order.customerName || authUser?.name || 'Khách hàng',
      rating: numRating,
      comment: cleanComment,
      spiceLevel: item.spiceLevel || 'Chuẩn vị',
    });
  }

  return orderDao.markOrderReviewed(order.id, {
    rating: numRating,
    comment: cleanComment,
    reviewedAt: new Date().toLocaleDateString('vi-VN'),
  });
}
