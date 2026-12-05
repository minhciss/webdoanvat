import { executeQuery, withTransaction } from '../config/db.js';
import { compileOrderSearchToSQL, hasStructuredExpression } from '../utils/searchParser.js';

function mapOrderRow(row, items = []) {
  return {
    id: row.id,
    userId: row.user_id || 'GUEST',
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    shippingAddress: row.shipping_address,
    orderDate: String(row.order_date || '').slice(0, 16),
    status: row.status,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    shippingFee: Number(row.shipping_fee) || 0,
    discountAmount: Number(row.discount_amount) || 0,
    promoDiscount: Number(row.promo_discount) || 0,
    promoTitle: row.promo_title || null,
    voucherCode: row.voucher_code || null,
    totalAmount: Number(row.total_amount) || 0,
    note: row.note || '',
    reviewed: Boolean(row.reviewed),
    rating: row.rating ? Number(row.rating) : null,
    reviewComment: row.review_comment || null,
    reviewedAt: row.reviewed_at || null,
    items,
  };
}

function mapOrderItemRow(r) {
  return {
    id: r.product_id,
    productId: r.product_id,
    name: r.product_name,
    price: Number(r.price) || 0,
    costPrice: Number(r.cost_price) || 0,
    quantity: Number(r.quantity) || 0,
    spiceLevel: r.spice_level || 'Cay vừa',
    image: r.image_url || '/images/products/banh_trang_cuon.jpg',
    subtotal: Number(r.subtotal) || 0,
  };
}

export async function attachItemsToOrders(orderRows, conn = null) {
  if (!orderRows.length) return [];
  const ids = orderRows.map((o) => o.id);
  const placeholders = ids.map(() => '?').join(', ');
  const itemRows = await executeQuery(
    `SELECT oi.*, COALESCE(oi.image_url, p.image_url) AS image_url
     FROM order_items oi
     LEFT JOIN products p ON oi.product_id = p.id
     WHERE oi.order_id IN (${placeholders})
     ORDER BY oi.id ASC`,
    ids,
    conn
  );

  const itemsByOrder = new Map();
  for (const r of itemRows) {
    if (!itemsByOrder.has(r.order_id)) itemsByOrder.set(r.order_id, []);
    itemsByOrder.get(r.order_id).push(mapOrderItemRow(r));
  }

  return orderRows.map((o) => mapOrderRow(o, itemsByOrder.get(o.id) || []));
}

export async function findAll({
  status,
  phone,
  userId,
  keyword,
  paymentMethod,
  priceFrom,
  priceTo,
  fromDate,
  toDate,
  expression,
} = {}) {
  let sql = `SELECT o.* FROM orders o WHERE 1=1`;
  const params = [];

  if (status && status !== 'all') {
    sql += ` AND o.status = ?`;
    params.push(status);
  }
  if (paymentMethod && paymentMethod !== 'all') {
    sql += ` AND o.payment_method = ?`;
    params.push(paymentMethod);
  }
  if (phone) {
    sql += ` AND o.customer_phone LIKE ?`;
    params.push(`%${phone}%`);
  }
  if (userId) {
    sql += ` AND o.user_id = ?`;
    params.push(userId);
  }
  if (priceFrom !== undefined && priceFrom !== '') {
    sql += ` AND o.total_amount >= ?`;
    params.push(Number(priceFrom));
  }
  if (priceTo !== undefined && priceTo !== '') {
    sql += ` AND o.total_amount <= ?`;
    params.push(Number(priceTo));
  }
  if (fromDate) {
    sql += ` AND DATE(o.order_date) >= ?`;
    params.push(fromDate);
  }
  if (toDate) {
    sql += ` AND DATE(o.order_date) <= ?`;
    params.push(toDate);
  }

  if (keyword && String(keyword).trim()) {
    const k = String(keyword).trim();
    sql += ` AND (LOWER(o.id) LIKE LOWER(?) OR LOWER(o.customer_name) LIKE LOWER(?) OR o.customer_phone LIKE ?)`;
    params.push(`%${k}%`, `%${k}%`, `%${k}%`);
  }

  const rawExpr = String(expression || '').trim();
  if (rawExpr) {
    if (hasStructuredExpression(rawExpr)) {
      const compiled = compileOrderSearchToSQL(rawExpr);
      if (compiled.sql) {
        sql += ` AND (${compiled.sql})`;
        params.push(...compiled.params);
      }
    } else {
      sql += ` AND (LOWER(o.id) LIKE LOWER(?) OR LOWER(o.customer_name) LIKE LOWER(?) OR o.customer_phone LIKE ?)`;
      params.push(`%${rawExpr}%`, `%${rawExpr}%`, `%${rawExpr}%`);
    }
  }

  sql += ` ORDER BY o.order_date DESC, o.created_at DESC`;
  const orderRows = await executeQuery(sql, params);
  return attachItemsToOrders(orderRows);
}

export async function findById(id, conn = null) {
  const rows = await executeQuery(
    `SELECT * FROM orders WHERE LOWER(id) = LOWER(?) LIMIT 1`,
    [id],
    conn
  );
  if (!rows[0]) return null;
  const attached = await attachItemsToOrders([rows[0]], conn);
  return attached[0];
}

export async function createOrderTransactional(orderPayload) {
  return withTransaction(async (conn) => {
    const resolvedItems = [];

    // 1. Khóa dòng & kiểm tra tồn kho thực tế, sau đó trừ kho
    for (const item of orderPayload.items) {
      const prodRows = await executeQuery(
        `SELECT id, name, price, cost_price, stock, image_url FROM products WHERE id = ? FOR UPDATE`,
        [item.id],
        conn
      );
      const prod = prodRows[0];
      if (!prod) {
        const err = new Error(`Sản phẩm mã ${item.id} không tồn tại trong hệ thống`);
        err.statusCode = 400;
        throw err;
      }
      const qty = Number(item.quantity) || 0;
      if (qty <= 0) {
        const err = new Error(`Số lượng sản phẩm ${prod.name} phải lớn hơn 0`);
        err.statusCode = 400;
        throw err;
      }
      if (Number(prod.stock) < qty) {
        const err = new Error(
          `Sản phẩm "${prod.name}" chỉ còn ${prod.stock} phần trong kho (bạn đặt ${qty})`
        );
        err.statusCode = 400;
        throw err;
      }

      const newStock = Number(prod.stock) - qty;
      const nextStatus = newStock <= 0 ? 'out_of_stock' : 'available';
      await executeQuery(
        `UPDATE products SET stock = ?, sold_count = sold_count + ?, status = ? WHERE id = ?`,
        [newStock, qty, nextStatus, prod.id],
        conn
      );

      await executeQuery(
        `INSERT INTO inventory_logs (product_id, change_type, quantity_change, remaining_stock, note, created_by)
         VALUES (?, 'EXPORT_ORDER', ?, ?, ?, ?)`,
        [
          prod.id,
          -qty,
          newStock,
          `Trừ kho đơn hàng #${orderPayload.id}`,
          orderPayload.actorEmail || orderPayload.customerName,
        ],
        conn
      );

      const unitPrice = Number(item.price) > 0 ? Number(item.price) : Number(prod.price);
      resolvedItems.push({
        id: prod.id,
        name: item.name || prod.name,
        price: unitPrice,
        costPrice: Number(prod.cost_price) || 0,
        quantity: qty,
        spiceLevel: item.spiceLevel || 'Cay vừa',
        image: item.image || prod.image_url,
        subtotal: unitPrice * qty,
      });
    }

    // 2. Tạo đơn hàng chính
    const userIdVal =
      orderPayload.userId && orderPayload.userId !== 'GUEST' ? orderPayload.userId : null;
    await executeQuery(
      `INSERT INTO orders (
        id, user_id, customer_name, customer_phone, shipping_address, order_date,
        status, payment_method, payment_status, shipping_fee, discount_amount,
        promo_discount, promo_title, voucher_code, total_amount, note
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderPayload.id,
        userIdVal,
        orderPayload.customerName,
        orderPayload.customerPhone,
        orderPayload.shippingAddress,
        orderPayload.orderDate,
        'pending',
        orderPayload.paymentMethod || 'vietqr',
        orderPayload.paymentMethod === 'cod' ? 'unpaid' : 'paid',
        orderPayload.shippingFee,
        orderPayload.discountAmount,
        orderPayload.promoDiscount || 0,
        orderPayload.promoTitle || null,
        orderPayload.voucherCode || null,
        orderPayload.totalAmount,
        orderPayload.note || '',
      ],
      conn
    );

    // 3. Tạo chi tiết đơn hàng
    for (const it of resolvedItems) {
      await executeQuery(
        `INSERT INTO order_items (
          order_id, product_id, product_name, price, cost_price, quantity, spice_level, image_url, subtotal
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderPayload.id,
          it.id,
          it.name,
          it.price,
          it.costPrice,
          it.quantity,
          it.spiceLevel,
          it.image,
          it.subtotal,
        ],
        conn
      );
    }

    // 4. Đánh dấu voucher / CTKM đã dùng
    if (orderPayload.voucherCode) {
      await executeQuery(
        `UPDATE vouchers SET used_count = used_count + 1 WHERE UPPER(code) = UPPER(?)`,
        [orderPayload.voucherCode],
        conn
      );
      const [singleRes] = await conn.execute(
        `UPDATE single_use_vouchers
         SET is_used = TRUE, used_by = ?, used_at = ?, order_id = ?
         WHERE UPPER(code) = UPPER(?) AND is_used = FALSE`,
        [
          `${orderPayload.customerName} (${userIdVal || 'GUEST'})`,
          orderPayload.orderDate,
          orderPayload.id,
          orderPayload.voucherCode,
        ]
      );
      if (orderPayload.isSingleUseVoucher && singleRes.affectedRows === 0) {
        const err = new Error(
          `Mã ${orderPayload.voucherCode} đã được sử dụng! (Voucher này chỉ xài 1 lần duy nhất)`
        );
        err.statusCode = 400;
        throw err;
      }
    }

    if (orderPayload.matchedTierId) {
      await executeQuery(
        `UPDATE invoice_tiers
         SET applied_count = applied_count + 1, total_discount_given = total_discount_given + ?
         WHERE id = ?`,
        [orderPayload.promoDiscount || 0, orderPayload.matchedTierId],
        conn
      );
    }

    // 5. Cập nhật thống kê khách hàng
    if (userIdVal) {
      const userRows = await executeQuery(
        `SELECT total_spent, role FROM users WHERE id = ? FOR UPDATE`,
        [userIdVal],
        conn
      );
      if (userRows[0] && userRows[0].role === 'customer') {
        const nextSpent = Number(userRows[0].total_spent || 0) + Number(orderPayload.totalAmount);
        const nextRank =
          nextSpent >= 500000 ? 'Kim Cương' : nextSpent >= 200000 ? 'VIP' : 'Thành viên';
        await executeQuery(
          `UPDATE users SET order_count = order_count + 1, total_spent = ?, rank_name = ? WHERE id = ?`,
          [nextSpent, nextRank, userIdVal],
          conn
        );
      }
    }

    // 6. Ghi audit log
    await executeQuery(
      `INSERT INTO audit_logs (user_email, action, detail) VALUES (?, ?, ?)`,
      [
        orderPayload.actorEmail || orderPayload.customerName,
        'Tạo đơn hàng mới',
        `Đơn ${orderPayload.id} - Tổng thanh toán: ${Number(orderPayload.totalAmount).toLocaleString('vi-VN')}đ`,
      ],
      conn
    );

    return findById(orderPayload.id, conn);
  });
}

export async function updateStatusTransactional(orderId, { status, paymentStatus, reason, actorEmail }) {
  return withTransaction(async (conn) => {
    const rows = await executeQuery(
      `SELECT * FROM orders WHERE UPPER(id) = UPPER(?) FOR UPDATE`,
      [orderId],
      conn
    );
    const existing = rows[0];
    if (!existing) return null;

    if (status === 'cancelled' && existing.status !== 'cancelled') {
      if (!['pending', 'confirmed'].includes(existing.status)) {
        const err = new Error(
          `Không thể hủy đơn hàng đang ở trạng thái "${existing.status}"`
        );
        err.statusCode = 400;
        throw err;
      }

      // Hoàn kho atomically
      const items = await executeQuery(
        `SELECT product_id, product_name, quantity FROM order_items WHERE order_id = ?`,
        [existing.id],
        conn
      );

      for (const item of items) {
        const prodRows = await executeQuery(
          `SELECT id, stock, sold_count FROM products WHERE id = ? FOR UPDATE`,
          [item.product_id],
          conn
        );
        if (prodRows[0]) {
          const qty = Number(item.quantity) || 0;
          const nextStock = Number(prodRows[0].stock) + qty;
          const nextSold = Math.max(0, Number(prodRows[0].sold_count) - qty);
          await executeQuery(
            `UPDATE products SET stock = ?, sold_count = ?, status = 'available' WHERE id = ?`,
            [nextStock, nextSold, item.product_id],
            conn
          );
          await executeQuery(
            `INSERT INTO inventory_logs (product_id, change_type, quantity_change, remaining_stock, note, created_by)
             VALUES (?, 'ADJUSTMENT', ?, ?, ?, ?)`,
            [
              item.product_id,
              qty,
              nextStock,
              `Hoàn kho do hủy đơn #${existing.id}`,
              actorEmail || 'system',
            ],
            conn
          );
        }
      }

      const nextNote = reason
        ? `${existing.note ? `${existing.note} ` : ''}(Lý do hủy: ${reason})`
        : existing.note;

      await executeQuery(
        `UPDATE orders SET status = 'cancelled', note = ? WHERE id = ?`,
        [nextNote, existing.id],
        conn
      );

      await executeQuery(
        `INSERT INTO audit_logs (user_email, action, detail) VALUES (?, ?, ?)`,
        [
          actorEmail || 'Admin (admin@anvatpro.vn)',
          'Hủy đơn & hoàn kho',
          `Hủy đơn ${existing.id}${reason ? ` - Lý do: ${reason}` : ''} (Đã hoàn ${items.reduce((s, i) => s + i.quantity, 0)} phần về kho)`,
        ],
        conn
      );
    } else {
      const nextStatus = status || existing.status;
      const nextPayStatus =
        paymentStatus || (nextStatus === 'completed' ? 'paid' : existing.payment_status);

      await executeQuery(
        `UPDATE orders SET status = ?, payment_status = ? WHERE id = ?`,
        [nextStatus, nextPayStatus, existing.id],
        conn
      );

      await executeQuery(
        `INSERT INTO audit_logs (user_email, action, detail) VALUES (?, ?, ?)`,
        [
          actorEmail || 'Admin (admin@anvatpro.vn)',
          'Cập nhật trạng thái đơn',
          `Đơn ${existing.id} chuyển sang: ${nextStatus.toUpperCase()}`,
        ],
        conn
      );
    }

    return findById(existing.id, conn);
  });
}

export async function markOrderReviewed(orderId, { rating, comment, reviewedAt }) {
  await executeQuery(
    `UPDATE orders SET reviewed = 1, rating = ?, review_comment = ?, reviewed_at = ? WHERE UPPER(id) = UPPER(?)`,
    [rating, comment, reviewedAt, orderId]
  );
  return findById(orderId);
}
