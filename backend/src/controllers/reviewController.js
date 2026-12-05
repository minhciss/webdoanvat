import * as reviewService from '../services/reviewService.js';

export const getReviews = async (req, res, next) => {
  try {
    const result = await reviewService.listReviews(req.query);
    return res.json({ success: true, count: result.length, data: result });
  } catch (err) {
    next(err);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const created = await reviewService.createReview(req.body, req.user || null);
    return res.status(201).json({
      success: true,
      message: 'Gửi đánh giá thành công',
      data: created,
    });
  } catch (err) {
    next(err);
  }
};

export const replyReview = async (req, res, next) => {
  try {
    const updated = await reviewService.replyReview(
      req.params.id,
      req.body?.reply,
      req.user || null
    );
    return res.json({
      success: true,
      message: 'Đã gửi phản hồi thành công',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const hideReview = async (req, res, next) => {
  try {
    await reviewService.hideReview(req.params.id, req.user || null);
    return res.json({ success: true, message: 'Đã ẩn đánh giá thành công' });
  } catch (err) {
    next(err);
  }
};
