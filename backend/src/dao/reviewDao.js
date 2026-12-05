import { executeQuery, withTransaction } from '../config/db.js';

function mapReviewRow(r) {
  const dateStr = r.created_at
    ? String(r.created_at).slice(0, 10).split('-').reverse().join('/')
    : '';
  return {
    id: Number(r.id),
    productId: r.product_id,
    productName: r.product_name || r.joined_product_name || '',
    userId: r.user_id || null,
    userName: r.user_name,
    rating: Number(r.rating) || 5,
    comment: r.comment,
    spiceLevel: r.spice_level || 'Cay vừa',
    reply: r.reply_text || null,
    repliedBy: r.replied_by || null,
    replyDate: r.reply_date || null,
    date: dateStr,
  };
}

export async function findAll({ productId } = {}) {
  let sql = `
    SELECT r.*, p.name AS joined_product_name
    FROM reviews r
    LEFT JOIN products p ON r.product_id = p.id
    WHERE r.is_hidden = 0
  `;
  const params = [];
  if (productId) {
    sql += ` AND r.product_id = ?`;
    params.push(productId);
  }
  sql += ` ORDER BY r.created_at DESC, r.id DESC`;
  const rows = await executeQuery(sql, params);
  return rows.map(mapReviewRow);
}

export async function createReview(rev) {
  return withTransaction(async (conn) => {
    const result = await executeQuery(
      `INSERT INTO reviews (product_id, product_name, user_id, user_name, rating, comment, spice_level)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        rev.productId,
        rev.productName || null,
        rev.userId || null,
        rev.userName,
        Number(rev.rating) || 5,
        rev.comment,
        rev.spiceLevel || 'Cay vừa',
      ],
      conn
    );

    // Cập nhật điểm sao & số lượt đánh giá thật của món
    const aggRows = await executeQuery(
      `SELECT COUNT(*) AS cnt, ROUND(AVG(rating), 1) AS avg_rating
       FROM reviews WHERE product_id = ? AND is_hidden = 0`,
      [rev.productId],
      conn
    );
    if (aggRows[0]) {
      await executeQuery(
        `UPDATE products SET rating = COALESCE(?, rating), review_count = ? WHERE id = ?`,
        [aggRows[0].avg_rating || 5.0, aggRows[0].cnt || 0, rev.productId],
        conn
      );
    }

    if (rev.userId && rev.userId !== 'GUEST') {
      await executeQuery(
        `UPDATE users SET loyalty_points = loyalty_points + 20 WHERE id = ?`,
        [rev.userId],
        conn
      );
    }

    const rows = await executeQuery(
      `SELECT r.*, p.name AS joined_product_name FROM reviews r LEFT JOIN products p ON r.product_id = p.id WHERE r.id = ?`,
      [result.insertId],
      conn
    );
    return mapReviewRow(rows[0]);
  });
}

export async function replyReview(id, { reply, repliedBy, replyDate }) {
  await executeQuery(
    `UPDATE reviews SET reply_text = ?, replied_by = ?, reply_date = ? WHERE id = ?`,
    [reply, repliedBy || 'ĂnVặtPro (Chủ quán)', replyDate, id]
  );
  const rows = await executeQuery(
    `SELECT r.*, p.name AS joined_product_name FROM reviews r LEFT JOIN products p ON r.product_id = p.id WHERE r.id = ?`,
    [id]
  );
  return rows[0] ? mapReviewRow(rows[0]) : null;
}

export async function hideReview(id) {
  await executeQuery(`UPDATE reviews SET is_hidden = 1 WHERE id = ?`, [id]);
}
