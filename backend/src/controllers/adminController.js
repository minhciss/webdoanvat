import * as reportService from '../services/reportService.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const data = await reportService.getDashboardSummary();
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const getFinancialReports = async (req, res, next) => {
  try {
    const year = Number(req.query.year) || new Date().getFullYear();
    const data = await reportService.getFinancialReports({ year });
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const getPeriodReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await reportService.getPeriodReport({ startDate, endDate });
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const getTopProductsReport = async (req, res, next) => {
  try {
    const { mode = 'quarter', year = 2026, limit = 10 } = req.query;
    const data = await reportService.getTopProductsReport({
      mode,
      year: Number(year) || 2026,
      limit: Number(limit) || 10,
    });
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await reportService.getAuditLogs(req.query.limit || 100);
    return res.json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
};
