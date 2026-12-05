import { executeQuery } from '../config/db.js';
import { mapProductRow } from './productDao.js';

const ORDER_COST_SUBQUERY = `
  SELECT
    oi.order_id,
    COALESCE(SUM(oi.subtotal), 0) AS order_subtotal,
    COALESCE(SUM(COALESCE(NULLIF(oi.cost_price, 0), p.cost_price, 0) * oi.quantity), 0) AS order_cost
  FROM order_items oi
  LEFT JOIN products p ON oi.product_id = p.id
  GROUP BY oi.order_id
`;

export async function getDashboardStats() {
  const [kpiRows, statusRows, recentDaysRows, lowStockRows, topProdRows, reviewRows] =
    await Promise.all([
      executeQuery(`
        SELECT
          COUNT(*) AS total_orders,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_orders,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_orders,
          COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) AS revenue
        FROM orders
      `),
      executeQuery(`
        SELECT status, COUNT(*) AS cnt FROM orders GROUP BY status
      `),
      executeQuery(`
        SELECT
          DATE(order_date) AS day_date,
          COALESCE(SUM(total_amount), 0) AS revenue,
          COUNT(*) AS order_count
        FROM orders
        WHERE status = 'completed'
        GROUP BY DATE(order_date)
        ORDER BY day_date DESC
        LIMIT 7
      `),
      executeQuery(`
        SELECT p.*, c.name AS category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.stock <= 5
        ORDER BY p.stock ASC
      `),
      executeQuery(`
        SELECT p.*, c.name AS category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        ORDER BY p.sold_count DESC
        LIMIT 5
      `),
      executeQuery(`
        SELECT COUNT(*) AS total_reviews, COALESCE(ROUND(AVG(rating), 1), 5.0) AS avg_rating
        FROM reviews WHERE is_hidden = 0
      `),
    ]);

  const countProdRows = await executeQuery(`SELECT COUNT(*) AS cnt FROM products`);
  const kpi = kpiRows[0] || {};
  const revStat = reviewRows[0] || {};

  return {
    totalOrders: Number(kpi.total_orders) || 0,
    completedOrders: Number(kpi.completed_orders) || 0,
    pendingOrders: Number(kpi.pending_orders) || 0,
    revenue: Number(kpi.revenue) || 0,
    totalProducts: Number(countProdRows[0]?.cnt) || 0,
    lowStockCount: lowStockRows.length,
    lowStockItems: lowStockRows.map(mapProductRow),
    topSellers: topProdRows.map(mapProductRow),
    avgRating: Number(revStat.avg_rating) || 5.0,
    totalReviews: Number(revStat.total_reviews) || 0,
    statusBreakdown: statusRows.reduce((acc, r) => {
      acc[r.status] = Number(r.cnt) || 0;
      return acc;
    }, {}),
    recent7Days: [...recentDaysRows].reverse().map((d) => ({
      date: String(d.day_date || '').slice(0, 10),
      revenue: Number(d.revenue) || 0,
      orderCount: Number(d.order_count) || 0,
    })),
  };
}

export async function getPeriodSummary({ startDate, endDate }) {
  const rows = await executeQuery(
    `SELECT
      COUNT(o.id) AS total_orders,
      SUM(CASE WHEN o.status = 'completed' THEN 1 ELSE 0 END) AS completed_orders,
      COALESCE(SUM(CASE WHEN o.status = 'completed' THEN o.total_amount ELSE 0 END), 0) AS total_revenue,
      COALESCE(SUM(CASE WHEN o.status = 'completed' THEN COALESCE(oa.order_cost, 0) ELSE 0 END), 0) AS total_cost,
      COALESCE(SUM(CASE WHEN o.status = 'completed' THEN o.discount_amount ELSE 0 END), 0) AS total_discount,
      COALESCE(SUM(CASE WHEN o.status = 'completed' THEN COALESCE(oa.order_subtotal, 0) ELSE 0 END), 0) AS gross_subtotal
     FROM orders o
     LEFT JOIN (${ORDER_COST_SUBQUERY}) oa ON o.id = oa.order_id
     WHERE (? = '' OR DATE(o.order_date) >= ?)
       AND (? = '' OR DATE(o.order_date) <= ?)`,
    [startDate || '', startDate || '', endDate || '', endDate || '']
  );

  const r = rows[0] || {};
  const totalRevenue = Number(r.total_revenue) || 0;
  const totalCost = Number(r.total_cost) || 0;
  const netProfit = totalRevenue - totalCost;
  const completedCount = Number(r.completed_orders) || 0;

  return {
    totalOrders: Number(r.total_orders) || 0,
    completedOrdersCount: completedCount,
    totalRevenue,
    totalCost,
    netProfit,
    totalDiscount: Number(r.total_discount) || 0,
    grossSubtotal: Number(r.gross_subtotal) || 0,
    avgOrderValue: completedCount > 0 ? Math.round(totalRevenue / completedCount) : 0,
  };
}

export async function getQuarterlyReport(year) {
  const rows = await executeQuery(
    `SELECT
      QUARTER(o.order_date) AS q_num,
      COUNT(o.id) AS order_count,
      COALESCE(SUM(o.total_amount), 0) AS revenue,
      COALESCE(SUM(COALESCE(oa.order_cost, 0)), 0) AS cost,
      COALESCE(SUM(o.discount_amount), 0) AS discount_total
     FROM orders o
     LEFT JOIN (${ORDER_COST_SUBQUERY}) oa ON o.id = oa.order_id
     WHERE o.status = 'completed' AND YEAR(o.order_date) = ?
     GROUP BY QUARTER(o.order_date)
     ORDER BY q_num ASC`,
    [Number(year)]
  );

  const byQ = new Map(rows.map((r) => [Number(r.q_num), r]));
  const labels = [
    'Quý 1 (Tháng 1 - 3)',
    'Quý 2 (Tháng 4 - 6)',
    'Quý 3 (Tháng 7 - 9)',
    'Quý 4 (Tháng 10 - 12)',
  ];

  const quarters = [1, 2, 3, 4].map((qNum, idx) => {
    const row = byQ.get(qNum);
    const revenue = Number(row?.revenue) || 0;
    const cost = Number(row?.cost) || 0;
    const profit = revenue - cost;
    const marginVal = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : '0.0';
    return {
      quarterNum: qNum,
      quarter: labels[idx],
      orderCount: Number(row?.order_count) || 0,
      revenue,
      cost,
      profit,
      discountTotal: Number(row?.discount_total) || 0,
      margin: `${marginVal}%`,
    };
  });

  const totalRevenue = quarters.reduce((s, q) => s + q.revenue, 0);
  const totalCost = quarters.reduce((s, q) => s + q.cost, 0);
  const totalProfit = totalRevenue - totalCost;
  const totalOrders = quarters.reduce((s, q) => s + q.orderCount, 0);

  return { year: Number(year), quarters, totalRevenue, totalCost, totalProfit, totalOrders };
}

export async function getMonthly3YearsReport() {
  const yearRows = await executeQuery(
    `SELECT DISTINCT YEAR(order_date) AS yr
     FROM orders WHERE status = 'completed'
     ORDER BY yr DESC LIMIT 3`
  );
  const years = yearRows.map((r) => Number(r.yr)).sort((a, b) => a - b);
  if (years.length === 0) return { years: [], months: [] };

  const placeholders = years.map(() => '?').join(', ');
  const rows = await executeQuery(
    `SELECT
      YEAR(o.order_date) AS yr,
      MONTH(o.order_date) AS mo,
      COUNT(o.id) AS order_count,
      COALESCE(SUM(o.total_amount), 0) AS revenue,
      COALESCE(SUM(COALESCE(oa.order_cost, 0)), 0) AS cost
     FROM orders o
     LEFT JOIN (${ORDER_COST_SUBQUERY}) oa ON o.id = oa.order_id
     WHERE o.status = 'completed' AND YEAR(o.order_date) IN (${placeholders})
     GROUP BY YEAR(o.order_date), MONTH(o.order_date)
     ORDER BY yr ASC, mo ASC`,
    years
  );

  const cellMap = new Map();
  for (const r of rows) {
    cellMap.set(`${r.yr}-${r.mo}`, {
      orderCount: Number(r.order_count) || 0,
      revenue: Number(r.revenue) || 0,
      cost: Number(r.cost) || 0,
      profit: (Number(r.revenue) || 0) - (Number(r.cost) || 0),
    });
  }

  const months = Array.from({ length: 12 }, (_, idx) => {
    const m = idx + 1;
    const byYear = {};
    for (const y of years) {
      byYear[y] = cellMap.get(`${y}-${m}`) || { orderCount: 0, revenue: 0, cost: 0, profit: 0 };
    }
    return { month: m, label: `Tháng ${m}`, byYear };
  });

  return { years, months };
}

export async function getYearlyReport() {
  const rows = await executeQuery(
    `SELECT
      YEAR(o.order_date) AS yr,
      COUNT(o.id) AS order_count,
      COALESCE(SUM(o.total_amount), 0) AS revenue,
      COALESCE(SUM(COALESCE(oa.order_cost, 0)), 0) AS cost,
      COALESCE(SUM(o.discount_amount), 0) AS discount_total
     FROM orders o
     LEFT JOIN (${ORDER_COST_SUBQUERY}) oa ON o.id = oa.order_id
     WHERE o.status = 'completed'
     GROUP BY YEAR(o.order_date)
     ORDER BY yr DESC`
  );

  return rows.map((r) => {
    const revenue = Number(r.revenue) || 0;
    const cost = Number(r.cost) || 0;
    const profit = revenue - cost;
    return {
      year: Number(r.yr),
      orderCount: Number(r.order_count) || 0,
      revenue,
      cost,
      profit,
      discountTotal: Number(r.discount_total) || 0,
      margin: revenue > 0 ? `${((profit / revenue) * 100).toFixed(1)}%` : '0.0%',
    };
  });
}

export async function getTopProductsByPeriod({ mode = 'quarter', year = 2026 }) {
  const bucketExpr =
    mode === 'month'
      ? `CONCAT('m', MONTH(o.order_date))`
      : mode === 'year'
      ? `CONCAT('y', YEAR(o.order_date))`
      : `CONCAT('q', QUARTER(o.order_date))`;

  const yearClause = mode === 'year' ? '' : 'AND YEAR(o.order_date) = ?';
  const params = mode === 'year' ? [] : [Number(year)];

  const rows = await executeQuery(
    `SELECT
      p.id AS product_id,
      p.name AS product_name,
      p.price,
      p.image_url,
      c.name AS category_name,
      ${bucketExpr} AS bucket_key,
      COALESCE(SUM(oi.quantity), 0) AS qty,
      COALESCE(SUM(oi.subtotal), 0) AS rev
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN order_items oi ON p.id = oi.product_id
     LEFT JOIN orders o ON oi.order_id = o.id AND o.status = 'completed' ${yearClause}
     GROUP BY p.id, p.name, p.price, p.image_url, c.name, bucket_key
     ORDER BY p.id`,
    params
  );

  return rows;
}

export async function getAuditLogs(limit = 100) {
  const rows = await executeQuery(
    `SELECT id, user_email, action, detail, created_at
     FROM audit_logs
     ORDER BY created_at DESC, id DESC
     LIMIT ?`,
    [Number(limit) || 100]
  );
  return rows.map((r) => ({
    id: Number(r.id),
    time: String(r.created_at || '').slice(0, 16),
    user: r.user_email,
    action: r.action,
    detail: r.detail,
  }));
}

export async function insertAuditLog({ userEmail, action, detail, ipAddress = null }) {
  const res = await executeQuery(
    `INSERT INTO audit_logs (user_email, action, detail, ip_address) VALUES (?, ?, ?, ?)`,
    [userEmail || 'system', action, detail, ipAddress]
  );
  return { id: res.insertId, user: userEmail, action, detail };
}
