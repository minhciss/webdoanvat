import * as reviewDao from '../dao/reviewDao.js';
import * as reportDao from '../dao/reportDao.js';

export async function listReviews(query) {
  return reviewDao.findAll(query);
}

export async function createReview(payload, authUser = null) {
  const { productId, userName, rating, comment, spiceLevel, productName } = payload;
  if (!productId || !comment) {
    const err = new Error('Vui lòng chọn món và nhập nội dung đánh giá');
    err.statusCode = 400;
    throw err;
  }

  const created = await reviewDao.createReview({
    productId,
    productName,
    userId: authUser?.id || null,
    userName: String(userName || authUser?.name || 'Thực khách').trim(),
    rating: Number(rating) || 5,
    comment: String(comment).trim(),
    spiceLevel: spiceLevel || 'Cay vừa',
  });

  await reportDao.insertAuditLog({
    userEmail: authUser?.email || created.userName,
    action: 'Gửi đánh giá',
    detail: `Đánh giá ${created.rating}★ cho món ${productId}: "${created.comment}"`,
  });

  return created;
}

export async function replyReview(reviewId, replyText, adminUser = null) {
  const cleanText = String(replyText || '').trim();
  if (!cleanText) {
    const err = new Error('Vui lòng nhập nội dung phản hồi');
    err.statusCode = 400;
    throw err;
  }
  const updated = await reviewDao.replyReview(reviewId, {
    reply: cleanText,
    repliedBy: adminUser?.name || 'ĂnVặtPro (Chủ quán)',
    replyDate: new Date().toLocaleDateString('vi-VN'),
  });
  await reportDao.insertAuditLog({
    userEmail: adminUser?.email || 'Admin (admin@anvatpro.vn)',
    action: 'Phản hồi đánh giá',
    detail: `Chủ quán trả lời đánh giá #${reviewId}: "${cleanText}"`,
  });
  return updated;
}

export async function hideReview(reviewId, adminUser = null) {
  await reviewDao.hideReview(reviewId);
  await reportDao.insertAuditLog({
    userEmail: adminUser?.email || 'Admin (admin@anvatpro.vn)',
    action: 'Ẩn đánh giá',
    detail: `Admin ẩn đánh giá ID #${reviewId}`,
  });
}
