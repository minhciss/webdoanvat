import * as reportDao from '../dao/reportDao.js';

export async function getDashboardSummary() {
  return reportDao.getDashboardStats();
}

export async function getFinancialReports({ year = 2026 } = {}) {
  const [quarterly, monthly3Years, yearly] = await Promise.all([
    reportDao.getQuarterlyReport(year),
    reportDao.getMonthly3YearsReport(),
    reportDao.getYearlyReport(),
  ]);
  return { quarterly, monthly3Years, yearly };
}

export async function getPeriodReport({ startDate, endDate }) {
  return reportDao.getPeriodSummary({ startDate, endDate });
}

export async function getTopProductsReport({ mode = 'quarter', year = 2026, limit = 10 }) {
  const rawRows = await reportDao.getTopProductsByPeriod({ mode, year });
  const prodMap = new Map();

  for (const r of rawRows) {
    if (!prodMap.has(r.product_id)) {
      prodMap.set(r.product_id, {
        id: r.product_id,
        name: r.product_name,
        price: Number(r.price) || 0,
        image: r.image_url || '/images/products/banh_trang_cuon.jpg',
        categoryName: r.category_name || 'Món ăn vặt',
        buckets: {},
        periodQty: 0,
        periodRev: 0,
      });
    }
    const entry = prodMap.get(r.product_id);
    if (r.bucket_key) {
      const qty = Number(r.qty) || 0;
      const rev = Number(r.rev) || 0;
      entry.buckets[r.bucket_key] = { qty, rev };
      entry.periodQty += qty;
      entry.periodRev += rev;
    }
  }

  const sorted = Array.from(prodMap.values()).sort(
    (a, b) => b.periodRev - a.periodRev || b.periodQty - a.periodQty
  );
  const totalAllRev = sorted.reduce((s, p) => s + p.periodRev, 0);
  const ranked = sorted.map((p, idx) => ({
    ...p,
    rank: idx + 1,
    percent: totalAllRev > 0 ? ((p.periodRev / totalAllRev) * 100).toFixed(1) : '0.0',
  }));

  return {
    topProducts: limit ? ranked.slice(0, Number(limit)) : ranked,
    allProducts: ranked,
    totalAllRev,
  };
}

export async function getAuditLogs(limit = 100) {
  return reportDao.getAuditLogs(limit);
}
