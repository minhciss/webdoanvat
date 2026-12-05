import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import * as XLSX from 'xlsx';
import {
  Calendar,
  DollarSign,
  TrendingUp,
  Printer,
  FileSpreadsheet,
  Upload,
  Download,
  Filter,
  Search,
  BarChart3,
  PieChart,
  Clock,
  ArrowRight,
  Receipt,
  FileText,
  ShoppingBag,
  CreditCard,
  Award,
  Layers,
  Sparkles,
  Code2,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  PeriodRevenueChart,
  QuarterlyFinancialChart,
  Monthly3YearsChart,
  ProductRevenueChart,
  ProductTop10BarChart,
  AdvancedSearchChart,
} from './ReportCharts';
import {
  buildAst,
  evalAstOnRecord,
  hasStructuredQuery,
  ORDER_EXPRESSION_FIELDS,
  buildExpressionFromRules,
} from '../../utils/searchExpression';
import { api } from '../../services/api';

const TOP_PRODUCT_COLORS = [
  '#0ea5e9',
  '#f59e0b',
  '#10b981',
  '#8b5cf6',
  '#f43f5e',
  '#06b6d4',
  '#ec4899',
  '#84cc16',
  '#6366f1',
  '#ea580c',
];

const ORDER_SEARCH_FIELDS = [
  { key: 'tong_tien', label: 'Tổng tiền (đ)', type: 'number' },
  { key: 'giam_gia', label: 'Giảm giá (đ)', type: 'number' },
  { key: 'phi_ship', label: 'Phí ship (đ)', type: 'number' },
  { key: 'trang_thai', label: 'Trạng thái', type: 'string' },
  { key: 'thanh_toan', label: 'Thanh toán', type: 'string' },
  { key: 'khach_hang', label: 'Khách hàng', type: 'string' },
  { key: 'sdt', label: 'Số ĐT', type: 'string' },
  { key: 'ngay', label: 'Ngày đặt (YYYY-MM-DD)', type: 'string' },
  { key: 'ma_don', label: 'Mã đơn', type: 'string' },
];

export default function AdminReports() {
  const { orders, products, importProductsFromExcel, showToast } = useApp();

  // Tab điều hướng báo cáo:
  // 'period' | 'quarterly' | 'products' | 'search'
  const [activeReportTab, setActiveReportTab] = useState('period');

  // 1. Khoảng thời gian thống kê (mặc định cả năm hiện tại)
  const [startDate, setStartDate] = useState(() => `${new Date().getFullYear()}-01-01`);
  const [endDate, setEndDate] = useState(() => `${new Date().getFullYear()}-12-31`);

  // 2. Năm tài chính
  const [selectedYear, setSelectedYear] = useState(() => String(new Date().getFullYear()));

  // 3. Tra cứu hóa đơn nâng cao (hỗ trợ AND / OR / < / > / <= / >=)
  const [searchKeyword, setSearchKeyword] = useState('');
  const [priceFrom, setPriceFrom] = useState('');
  const [priceTo, setPriceTo] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all');
  const [advExpression, setAdvExpression] = useState('');
  const [advRules, setAdvRules] = useState([
    { id: 1, logic: 'AND', field: 'tong_tien', fieldType: 'number', operator: '>=', value: '120000' },
    { id: 2, logic: 'AND', field: 'trang_thai', fieldType: 'string', operator: '=', value: 'completed' },
  ]);
  const [backendSearchOrders, setBackendSearchOrders] = useState(null);
  const [isQueryingBackend, setIsQueryingBackend] = useState(false);

  const fileInputRef = useRef(null);

  // Helper trích xuất năm, tháng, quý, YYYY-MM-DD an toàn (tránh lệch múi giờ UTC)
  const parseOrderDateInfo = (dateStr) => {
    const raw = String(dateStr || '').trim();
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      return {
        year,
        month,
        day,
        quarter: Math.ceil(month / 3),
        ymd: `${match[1]}-${match[2]}-${match[3]}`,
      };
    }
    const parsed = raw ? new Date(raw) : new Date();
    const d = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const day = d.getDate();
    return {
      year,
      month,
      day,
      quarter: Math.ceil(month / 3),
      ymd: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    };
  };

  // -------------------------------------------------------------
  // 4. THỐNG KÊ TOP 10 SẢN PHẨM THEO THÁNG / QUÝ / NĂM (4 QUÝ x 10 CỘT)
  // -------------------------------------------------------------
  const [currentYear] = useState(() => new Date().getFullYear());

  const [productPeriodMode, setProductPeriodMode] = useState('quarter'); // 'month' | 'quarter' | 'year'
  const [inputYear, setInputYear] = useState(() => String(new Date().getFullYear()));
  const [selectedProductFilter, setSelectedProductFilter] = useState('all'); // 'all' | product.id
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [hoveredProductId, setHoveredProductId] = useState(null);

  // Phím tắt chọn nhanh khoảng thời gian
  const setQuickRange = (type) => {
    const today = new Date();
    const formatYMD = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    if (type === 'today') {
      const dStr = formatYMD(today);
      setStartDate(dStr);
      setEndDate(dStr);
    } else if (type === '7days') {
      const past = new Date(today);
      past.setDate(past.getDate() - 7);
      setStartDate(formatYMD(past));
      setEndDate(formatYMD(today));
    } else if (type === 'thisMonth') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      setStartDate(formatYMD(firstDay));
      setEndDate(formatYMD(lastDay));
    } else if (type === 'all') {
      setStartDate('2026-01-01');
      setEndDate('2026-12-31');
    }
  };

  // =========================================================================
  // TÍNH TOÁN DỮ LIỆU THỐNG KÊ THỰC TẾ TỪ ORDERS + ORDER_ITEMS + PRODUCTS
  // =========================================================================

  // Bảng tra cứu giá vốn thực tế theo từng sản phẩm
  const productCostMap = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.id] = Number(p.costPrice) || 0;
    });
    return map;
  }, [products]);

  const computeOrderCost = (order) => {
    return (order.items || []).reduce((sum, item) => {
      const unitCost =
        item.costPrice != null ? Number(item.costPrice) : Number(productCostMap[item.id]) || 0;
      return sum + unitCost * (Number(item.quantity) || 0);
    }, 0);
  };

  // Thống kê doanh thu & tổng dư thực tế theo khoảng thời gian
  const periodStats = useMemo(() => {
    const filtered = orders.filter((o) => {
      const { ymd } = parseOrderDateInfo(o.orderDate);
      return (!startDate || ymd >= startDate) && (!endDate || ymd <= endDate);
    });

    const totalOrders = filtered.length;
    const completedOrders = filtered.filter((o) => o.status === 'completed');
    const totalRevenue = completedOrders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const totalCost = completedOrders.reduce((sum, o) => sum + computeOrderCost(o), 0);
    const netProfit = totalRevenue - totalCost;
    const avgOrderValue =
      completedOrders.length > 0 ? Math.round(totalRevenue / completedOrders.length) : 0;

    return {
      filteredOrders: filtered,
      totalOrders,
      completedOrdersCount: completedOrders.length,
      totalRevenue,
      totalCost,
      netProfit,
      avgOrderValue,
    };
  }, [orders, startDate, endDate, productCostMap]);

  // 3 năm gần nhất tính từ năm hiện tại (vd: 2024, 2025, 2026)
  const recent3Years = useMemo(
    () => [currentYear - 2, currentYear - 1, currentYear],
    [currentYear]
  );

  // Báo cáo tài chính THỰC TẾ theo 4 Quý của năm được chọn
  const quarterlyStats = useMemo(() => {
    const targetYearNum = Number(selectedYear) || currentYear;
    const quarterDefs = [
      { quarterNum: 1, quarter: 'Quý 1 (Tháng 1 - 3)', orderCount: 0, revenue: 0, cost: 0 },
      { quarterNum: 2, quarter: 'Quý 2 (Tháng 4 - 6)', orderCount: 0, revenue: 0, cost: 0 },
      { quarterNum: 3, quarter: 'Quý 3 (Tháng 7 - 9)', orderCount: 0, revenue: 0, cost: 0 },
      { quarterNum: 4, quarter: 'Quý 4 (Tháng 10 - 12)', orderCount: 0, revenue: 0, cost: 0 },
    ];

    orders.forEach((o) => {
      if (o.status !== 'completed') return;
      const { year, quarter } = parseOrderDateInfo(o.orderDate);
      if (year !== targetYearNum || quarter < 1 || quarter > 4) return;
      const q = quarterDefs[quarter - 1];
      q.orderCount += 1;
      q.revenue += Number(o.totalAmount) || 0;
      q.cost += computeOrderCost(o);
    });

    const quarters = quarterDefs.map((q) => {
      const profit = q.revenue - q.cost;
      const margin = q.revenue > 0 ? `${((profit / q.revenue) * 100).toFixed(1)}%` : '0.0%';
      return { ...q, profit, margin };
    });

    const totalRevenue = quarters.reduce((s, q) => s + q.revenue, 0);
    const totalCost = quarters.reduce((s, q) => s + q.cost, 0);
    const totalProfit = totalRevenue - totalCost;
    const totalOrders = quarters.reduce((s, q) => s + q.orderCount, 0);
    const overallMargin =
      totalRevenue > 0 ? `${((totalProfit / totalRevenue) * 100).toFixed(1)}%` : '0.0%';

    return { quarters, totalRevenue, totalCost, totalProfit, totalOrders, overallMargin };
  }, [orders, selectedYear, currentYear, productCostMap]);

  // Bảng thống kê Tổng tiền & Tổng dư theo THÁNG của 3 năm gần nhất
  const monthly3YearsStats = useMemo(() => {
    const rows = Array.from({ length: 12 }, (_, idx) => {
      const byYear = {};
      recent3Years.forEach((y) => {
        byYear[y] = { orderCount: 0, revenue: 0, cost: 0, profit: 0 };
      });
      return { month: idx + 1, byYear, totalRevenue: 0, totalProfit: 0 };
    });

    orders.forEach((o) => {
      if (o.status !== 'completed') return;
      const { year, month } = parseOrderDateInfo(o.orderDate);
      if (!recent3Years.includes(year) || month < 1 || month > 12) return;
      const cell = rows[month - 1].byYear[year];
      const rev = Number(o.totalAmount) || 0;
      const cost = computeOrderCost(o);
      cell.orderCount += 1;
      cell.revenue += rev;
      cell.cost += cost;
      cell.profit = cell.revenue - cell.cost;
    });

    rows.forEach((row) => {
      row.totalRevenue = recent3Years.reduce((s, y) => s + row.byYear[y].revenue, 0);
      row.totalProfit = recent3Years.reduce((s, y) => s + row.byYear[y].profit, 0);
    });

    return rows;
  }, [orders, recent3Years, productCostMap]);

  // Bảng thống kê Tổng tiền & Tổng dư theo NĂM (3 năm gần nhất)
  const yearlyStats = useMemo(() => {
    return recent3Years.map((y) => {
      let orderCount = 0;
      let revenue = 0;
      let cost = 0;
      orders.forEach((o) => {
        if (o.status !== 'completed') return;
        const { year } = parseOrderDateInfo(o.orderDate);
        if (year !== y) return;
        orderCount += 1;
        revenue += Number(o.totalAmount) || 0;
        cost += computeOrderCost(o);
      });
      const profit = revenue - cost;
      const margin = revenue > 0 ? `${((profit / revenue) * 100).toFixed(1)}%` : '0.0%';
      return { year: y, orderCount, revenue, cost, profit, margin };
    });
  }, [orders, recent3Years, productCostMap]);

  // Phân tích doanh thu thực tế theo từng món ăn qua 4 Quý (tổng hợp từ đơn hoàn tất)
  const productQuarterStats = useMemo(() => {
    const targetYearNum = Number(inputYear) || currentYear;
    const statsMap = new Map();

    products.forEach((prod) => {
      statsMap.set(prod.id, {
        id: prod.id,
        name: prod.name,
        price: prod.price,
        image: prod.image,
        categoryName: prod.categoryName || 'Món ăn vặt',
        q1Qty: 0,
        q1Rev: 0,
        q2Qty: 0,
        q2Rev: 0,
        q3Qty: 0,
        q3Rev: 0,
        q4Qty: 0,
        q4Rev: 0,
        totalSold: 0,
        totalRev: 0,
      });
    });

    orders.forEach((ord) => {
      if (ord.status !== 'completed') return;
      const { year, quarter } = parseOrderDateInfo(ord.orderDate);
      if (year !== targetYearNum) return;

      (ord.items || []).forEach((item) => {
        const qty = Number(item.quantity) || 0;
        const unitPrice = Number(item.price) || 0;
        const rev = qty * unitPrice;
        if (qty <= 0) return;

        if (!statsMap.has(item.id)) {
          statsMap.set(item.id, {
            id: item.id,
            name: item.name,
            price: unitPrice,
            image: item.image || '/images/products/banh_trang_cuon.jpg',
            categoryName: 'Món ăn vặt',
            q1Qty: 0,
            q1Rev: 0,
            q2Qty: 0,
            q2Rev: 0,
            q3Qty: 0,
            q3Rev: 0,
            q4Qty: 0,
            q4Rev: 0,
            totalSold: 0,
            totalRev: 0,
          });
        }

        const entry = statsMap.get(item.id);
        entry[`q${quarter}Qty`] += qty;
        entry[`q${quarter}Rev`] += rev;
        entry.totalSold += qty;
        entry.totalRev += rev;
      });
    });

    return Array.from(statsMap.values()).sort(
      (a, b) => b.totalRev - a.totalRev || b.totalSold - a.totalSold
    );
  }, [orders, products, inputYear, currentYear]);

  // Danh sách các năm có dữ liệu (phục vụ dropdown Năm & tab Năm)
  const availableProductYears = useMemo(() => {
    const yearSet = new Set([2025, 2026, currentYear]);
    orders.forEach((ord) => {
      if (ord.status === 'completed') {
        const { year } = parseOrderDateInfo(ord.orderDate);
        if (year >= 2020 && year <= 2035) {
          yearSet.add(year);
        }
      }
    });
    return Array.from(yearSet).sort((a, b) => b - a); // Giảm dần cho dropdown
  }, [orders, currentYear]);

  // -------------------------------------------------------------
  // TÍNH TOÁN THỐNG KÊ TOP 10 SẢN PHẨM THEO THÁNG / QUÝ / NĂM
  // (Tổng hợp trực tiếp từ đơn hàng status === 'completed')
  // -------------------------------------------------------------
  const productSalesStats = useMemo(() => {
    const targetYearNum = Number(inputYear) || currentYear;
    const ascYears = [...availableProductYears].sort((a, b) => a - b);

    let periodBuckets = [];
    if (productPeriodMode === 'month') {
      periodBuckets = Array.from({ length: 12 }, (_, idx) => {
        const m = idx + 1;
        return { key: `m${m}`, label: `T${m}`, fullLabel: `Tháng ${m}` };
      });
    } else if (productPeriodMode === 'year') {
      periodBuckets = ascYears.map((y) => ({
        key: `y${y}`,
        label: String(y),
        fullLabel: `Năm ${y}`,
      }));
    } else {
      periodBuckets = [1, 2, 3, 4].map((q) => ({
        key: `q${q}`,
        label: `Q${q}`,
        fullLabel: `Quý ${q}`,
      }));
    }

    const createEmptyBuckets = () =>
      Object.fromEntries(periodBuckets.map((b) => [b.key, { qty: 0, rev: 0 }]));

    const statsMap = new Map();
    products.forEach((prod) => {
      statsMap.set(prod.id, {
        id: prod.id,
        name: prod.name,
        price: prod.price,
        image: prod.image,
        categoryName: prod.categoryName || 'Món ăn vặt',
        buckets: createEmptyBuckets(),
        periodQty: 0,
        periodRev: 0,
      });
    });

    let matchedOrdersCount = 0;

    orders.forEach((ord) => {
      if (ord.status !== 'completed') return;
      const { year, month, quarter } = parseOrderDateInfo(ord.orderDate);
      if (productPeriodMode !== 'year' && year !== targetYearNum) return;

      const bucketKey =
        productPeriodMode === 'month'
          ? `m${month}`
          : productPeriodMode === 'year'
          ? `y${year}`
          : `q${quarter}`;

      matchedOrdersCount += 1;

      (ord.items || []).forEach((item) => {
        const prodId = item.id || item.productId;
        const qty = Number(item.quantity) || 0;
        const unitPrice = Number(item.price) || 0;
        if (!prodId || qty <= 0) return;

        if (!statsMap.has(prodId)) {
          statsMap.set(prodId, {
            id: prodId,
            name: item.name || 'Món ăn vặt',
            price: unitPrice,
            image: item.image || '/images/products/banh_trang_cuon.jpg',
            categoryName: 'Món ăn vặt',
            buckets: createEmptyBuckets(),
            periodQty: 0,
            periodRev: 0,
          });
        }

        const entry = statsMap.get(prodId);
        const rev = qty * unitPrice;
        if (entry.buckets[bucketKey]) {
          entry.buckets[bucketKey].qty += qty;
          entry.buckets[bucketKey].rev += rev;
        }
        entry.periodQty += qty;
        entry.periodRev += rev;
      });
    });

    const items = Array.from(statsMap.values()).sort(
      (a, b) => b.periodRev - a.periodRev || b.periodQty - a.periodQty
    );

    const totalAllSales = items.reduce((sum, item) => sum + item.periodRev, 0);
    const totalAllQty = items.reduce((sum, item) => sum + item.periodQty, 0);

    const rankedItems = items.map((item, idx) => ({
      ...item,
      rank: idx + 1,
      percent: totalAllSales > 0 ? ((item.periodRev / totalAllSales) * 100).toFixed(1) : '0.0',
    }));

    const top10 = rankedItems.slice(0, 10);
    const displayed = showAllProducts ? rankedItems : top10;

    const displayedTotals = {
      buckets: Object.fromEntries(
        periodBuckets.map((b) => [
          b.key,
          {
            qty: displayed.reduce((sum, item) => sum + (item.buckets[b.key]?.qty || 0), 0),
            rev: displayed.reduce((sum, item) => sum + (item.buckets[b.key]?.rev || 0), 0),
          },
        ])
      ),
      periodQty: displayed.reduce((sum, item) => sum + item.periodQty, 0),
      periodRev: displayed.reduce((sum, item) => sum + item.periodRev, 0),
    };

    return {
      targetYearNum,
      periodBuckets,
      matchedOrdersCount,
      rankedItems,
      top10,
      displayed,
      displayedTotals,
      totalAllSales,
      totalAllQty,
    };
  }, [
    orders,
    products,
    availableProductYears,
    productPeriodMode,
    inputYear,
    showAllProducts,
    currentYear,
  ]);

  const handleExportProductStatsExcel = () => {
    try {
      const wb = XLSX.utils.book_new();
      const rows = productSalesStats.displayed.map((item) => {
        const row = {
          'Thứ Hạng': `Top ${item.rank}`,
          'Mã Món': item.id,
          'Tên Món Ăn': item.name,
          'Đơn Giá (VNĐ)': item.price,
        };
        productSalesStats.periodBuckets.forEach((b) => {
          row[`${b.label} - Doanh Thu (VNĐ)`] = item.buckets[b.key]?.rev || 0;
          row[`${b.label} - Số Lượng`] = item.buckets[b.key]?.qty || 0;
        });
        row['Tổng Số Lượng'] = item.periodQty;
        row['Tổng Cộng Doanh Thu (VNĐ)'] = item.periodRev;
        row['Tỷ Trọng (%)'] = `${item.percent}%`;
        return row;
      });

      const modeTag =
        productPeriodMode === 'month'
          ? `TheoThang_${inputYear}`
          : productPeriodMode === 'year'
          ? 'TheoNam'
          : `4Quy_${inputYear}`;

      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'ThongKe_SanPham');
      XLSX.writeFile(wb, `ThongKe_Top10_SanPham_${modeTag}.xlsx`);
      showToast('Đã xuất file Excel thống kê sản phẩm thành công!');
    } catch (e) {
      showToast('Lỗi xuất Excel: ' + e.message, 'error');
    }
  };

  // Tra cứu hóa đơn nâng cao (hỗ trợ AND / OR / < / > / <= / >= + kết hợp lọc thường)
  const parsedOrderExpression = useMemo(() => {
    const expr = advExpression.trim()
      ? advExpression.trim()
      : hasStructuredQuery(searchKeyword)
      ? searchKeyword.trim()
      : '';
    if (!expr) return { expr: '', ast: null, error: '' };
    try {
      return { expr, ast: buildAst(expr, ORDER_EXPRESSION_FIELDS), error: '' };
    } catch (err) {
      return { expr, ast: null, error: err.message };
    }
  }, [advExpression, searchKeyword]);

  const handleSyncOrderRules = (nextRules) => {
    setAdvRules(nextRules);
    setAdvExpression(buildExpressionFromRules(nextRules));
    setBackendSearchOrders(null);
  };

  const handleAddOrderRule = () => {
    handleSyncOrderRules([
      ...advRules,
      { id: Date.now(), logic: 'OR', field: 'thanh_toan', fieldType: 'string', operator: '=', value: 'vietqr' },
    ]);
  };

  const handleUpdateOrderRule = (id, patch) => {
    const next = advRules.map((r) => {
      if (r.id !== id) return r;
      const merged = { ...r, ...patch };
      if (patch.field) {
        const def = ORDER_SEARCH_FIELDS.find((f) => f.key === patch.field);
        merged.fieldType = def?.type || 'string';
        if (merged.fieldType === 'string' && !['=', '!=', 'LIKE'].includes(merged.operator)) {
          merged.operator = '=';
        }
      }
      return merged;
    });
    handleSyncOrderRules(next);
  };

  const handleRemoveOrderRule = (id) => {
    handleSyncOrderRules(advRules.filter((r) => r.id !== id));
  };

  const handleRunBackendOrderQuery = async () => {
    if (!parsedOrderExpression.expr) {
      setBackendSearchOrders(null);
      return;
    }
    setIsQueryingBackend(true);
    try {
      const res = await api.orders.list({ expression: parsedOrderExpression.expr });
      setBackendSearchOrders(res.data || []);
      showToast(`MySQL đã lọc ${(res.data || []).length} đơn theo biểu thức!`, 'info');
    } catch (err) {
      showToast(err.message || 'Biểu thức chưa hợp lệ khi truy vấn SQL!', 'error');
    } finally {
      setIsQueryingBackend(false);
    }
  };

  const advancedSearchResults = useMemo(() => {
    const sourceList = Array.isArray(backendSearchOrders) ? backendSearchOrders : orders;
    return sourceList.filter((o) => {
      if (parsedOrderExpression.ast && !Array.isArray(backendSearchOrders)) {
        if (!evalAstOnRecord(parsedOrderExpression.ast, o)) return false;
      } else if (!parsedOrderExpression.expr && searchKeyword.trim()) {
        const q = searchKeyword.toLowerCase();
        const match =
          o.id.toLowerCase().includes(q) ||
          o.customerName?.toLowerCase().includes(q) ||
          o.customerPhone?.includes(q);
        if (!match) return false;
      }

      if (filterStatus !== 'all' && o.status !== filterStatus) return false;
      if (filterPayment !== 'all' && o.paymentMethod !== filterPayment) return false;

      const amt = Number(o.totalAmount) || 0;
      if (priceFrom && amt < Number(priceFrom)) return false;
      if (priceTo && amt > Number(priceTo)) return false;

      return true;
    });
  }, [
    orders,
    backendSearchOrders,
    parsedOrderExpression,
    searchKeyword,
    filterStatus,
    filterPayment,
    priceFrom,
    priceTo,
  ]);

  // =========================================================================
  // XUẤT EXCEL ĐẦY ĐỦ 5 SHEET, FILE MẪU VÀ NHẬP EXCEL NẠP VÀO MYSQL DB
  // =========================================================================
  const handleExportExcel = () => {
    try {
      const wb = XLSX.utils.book_new();

      // Sheet 1: Doanh thu theo kỳ (có giá vốn & tổng dư thực tế)
      const s1Data = periodStats.filteredOrders.map((o) => {
        const cost = computeOrderCost(o);
        const rev = o.status === 'completed' ? Number(o.totalAmount) || 0 : 0;
        const profit = o.status === 'completed' ? rev - cost : 0;
        return {
          'Mã Đơn Hàng': o.id,
          'Khách Hàng': o.customerName,
          'Số Điện Thoại': o.customerPhone,
          'Thời Gian Đặt': o.orderDate,
          'Hình Thức': o.paymentMethod?.toUpperCase(),
          'Trạng Thái': o.status,
          'Tổng Tiền (VNĐ)': Number(o.totalAmount) || 0,
          'Giá Vốn (VNĐ)': cost,
          'Tổng Dư / LN (VNĐ)': profit,
        };
      });
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(
          s1Data.length > 0 ? s1Data : [{ 'Thông Báo': `Không có đơn từ ${startDate} đến ${endDate}` }]
        ),
        'DoanhThu_TheoKy'
      );

      // Sheet 2: Thống kê theo Tháng của 3 năm gần nhất
      const s2MonthlyData = monthly3YearsStats.map((r) => {
        const row = { 'Tháng': `Tháng ${r.month}` };
        recent3Years.forEach((y) => {
          row[`Thu ${y} (VNĐ)`] = r.byYear[y].revenue;
          row[`Dư/LN ${y} (VNĐ)`] = r.byYear[y].profit;
        });
        row['Tổng Thu 3 Năm'] = r.totalRevenue;
        row['Tổng Dư 3 Năm'] = r.totalProfit;
        return row;
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(s2MonthlyData), 'Thang_3NamGanNhat');

      // Sheet 3: Báo cáo tài chính theo Quý
      const s3QuarterData = quarterlyStats.quarters.map((q) => ({
        'Kỳ Báo Cáo': q.quarter,
        'Số Đơn Hoàn Tất': q.orderCount,
        'Tổng Tiền (VNĐ)': q.revenue,
        'Giá Vốn (VNĐ)': q.cost,
        'Tổng Dư / Lợi Nhuận (VNĐ)': q.profit,
        'Tỷ Suất LN': q.margin,
      }));
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(s3QuarterData),
        `TaiChinh_Quy_${selectedYear}`
      );

      // Sheet 4: Tổng hợp theo Năm (3 năm gần nhất)
      const s4YearData = yearlyStats.map((y) => ({
        'Năm': y.year,
        'Số Đơn Hoàn Tất': y.orderCount,
        'Tổng Tiền (VNĐ)': y.revenue,
        'Giá Vốn (VNĐ)': y.cost,
        'Tổng Dư / Lợi Nhuận (VNĐ)': y.profit,
        'Tỷ Suất LN': y.margin,
      }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(s4YearData), 'TongHop_TheoNam');

      // Sheet 5: Top 10 sản phẩm bán theo 4 Quý
      const s5ProdData = productQuarterStats.slice(0, 10).map((p, idx) => ({
        Hạng: idx + 1,
        'Mã Món': p.id,
        'Tên Món Ăn': p.name,
        'Đơn Giá': p.price,
        'SL Bán Q1': p.q1Qty,
        'Doanh Thu Q1': p.q1Rev,
        'SL Bán Q2': p.q2Qty,
        'Doanh Thu Q2': p.q2Rev,
        'SL Bán Q3': p.q3Qty,
        'Doanh Thu Q3': p.q3Rev,
        'SL Bán Q4': p.q4Qty,
        'Doanh Thu Q4': p.q4Rev,
        'Tổng Doanh Thu': p.totalRev,
      }));
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(s5ProdData),
        `Top10_SanPham_${inputYear}`
      );

      XLSX.writeFile(wb, `BaoCao_KinhDoanh_AnVatPro_${startDate}_${endDate}.xlsx`);
      showToast('Đã xuất File Excel thống kê 5 sheet thành công!', 'success');
    } catch (err) {
      showToast('Lỗi xuất Excel: ' + err.message, 'error');
    }
  };

  const handleDownloadExcelTemplate = () => {
    const templateRows = [
      {
        'Tên Món': 'Bánh Tráng Trộn Phô Mai Đặc Biệt',
        'Danh Mục': 'banh-trang',
        'Giá Bán': 35000,
        'Giá Vốn': 18000,
        'Giá Gốc': 42000,
        'Tồn Kho': 40,
        'Giảm Giá (%)': 17,
        'Độ Cay': 'Cay vừa',
        'Mô Tả': 'Bánh tráng trộn phô mai béo ngậy kèm xoài sợi, khô bò và trứng cút.',
        'Hình Ảnh': '/images/banh-trang-bo.jpg',
      },
      {
        'Tên Món': 'Trà Đào Cam Sả Mát Lạnh',
        'Danh Mục': 'tra-sua-nuoc',
        'Giá Bán': 30000,
        'Giá Vốn': 12000,
        'Giá Gốc': 35000,
        'Tồn Kho': 60,
        'Giảm Giá (%)': 14,
        'Độ Cay': 'Không cay',
        'Mô Tả': 'Trà đào thanh mát kèm cam vàng và sả thơm dịu.',
        'Hình Ảnh': '/images/tra-dao-cam-sa.jpg',
      },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(templateRows), 'Mau_SanPham');
    XLSX.writeFile(wb, 'Mau_Nhap_Mon_An_AnVatPro.xlsx');
    showToast('Đã tải File Excel mẫu thành công!', 'info');
  };

  const handleImportExcel = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const data = XLSX.utils.sheet_to_json(wb.Sheets[wsname]);

        if (data.length === 0) {
          showToast('File Excel không có dữ liệu!', 'error');
          return;
        }

        const preparedItems = data
          .map((row) => {
            const name = row['Tên Món'] || row['name'] || row['Tên Món Ăn'];
            const price = Number(row['Giá Bán'] || row['Giá'] || row['price'] || row['Đơn Giá'] || 0);
            if (!name || Number.isNaN(price) || price <= 0) return null;

            const costPrice =
              Number(row['Giá Vốn'] || row['costPrice'] || row['CostPrice']) ||
              Math.round(price * 0.55);
            const originalPrice =
              Number(row['Giá Gốc'] || row['originalPrice']) || price;
            const defaultSpice = row['Độ Cay'] || row['defaultSpice'] || 'Cay vừa';

            return {
              id: row['Mã Món'] || row['id'] || undefined,
              name: String(name).trim(),
              categoryId: String(row['Danh Mục'] || row['categoryId'] || 'banh-trang').trim(),
              price,
              costPrice,
              originalPrice,
              stock: Number(row['Tồn Kho'] || row['stock'] || 50),
              discountPercent:
                Number(row['Giảm Giá (%)'] || row['discountPercent'] || 0) ||
                (originalPrice > price
                  ? Math.round(((originalPrice - price) / originalPrice) * 100)
                  : 0),
              defaultSpice,
              spiceLevels:
                defaultSpice === 'Không cay'
                  ? ['Không cay']
                  : ['Không cay', 'Cay nhẹ', 'Cay vừa', 'Cay nhiều'],
              description: row['Mô Tả'] || row['description'] || 'Món ăn nhập từ file Excel',
              image: String(
                row['Hình Ảnh'] ||
                  row['image'] ||
                  row['imageUrl'] ||
                  '/images/banh-trang-tron-full.jpg'
              ).trim(),
            };
          })
          .filter(Boolean);

        if (preparedItems.length === 0) {
          showToast('Không có dòng hợp lệ (cần Tên Món và Giá Bán > 0)!', 'error');
          return;
        }

        await importProductsFromExcel(preparedItems);
      } catch (err) {
        showToast('Lỗi khi đọc hoặc nạp file Excel vào MySQL: ' + err.message, 'error');
      } finally {
        e.target.value = null;
      }
    };
    reader.readAsBinaryString(file);
  };

  const profitMarginPct =
    periodStats.totalRevenue > 0
      ? ((periodStats.netProfit / periodStats.totalRevenue) * 100).toFixed(1)
      : '0.0';
  const costRatioPct =
    periodStats.totalRevenue > 0
      ? ((periodStats.totalCost / periodStats.totalRevenue) * 100).toFixed(1)
      : '0.0';

  return (
    <div className="space-y-5">
      {/* Tiêu đề trang trọng chỉ hiển thị khi In / Xuất PDF */}
      <div className="hidden print:block border-b-2 border-stone-800 pb-3 mb-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-black uppercase tracking-wide text-stone-900">
              BÁO CÁO THỐNG KÊ HOẠT ĐỘNG KINH DOANH — ĂNVẶTPRO
            </h1>
            <p className="text-xs text-stone-600 mt-0.5">
              Hệ thống 3 lớp MySQL Express • Kỳ lọc: {startDate} đến {endDate} • Năm tài chính: {selectedYear}
            </p>
          </div>
          <div className="text-right text-[11px] text-stone-600">
            <div>Ngày xuất báo cáo: {new Date().toLocaleDateString('vi-VN')}</div>
            <div>Chuyên đề: {activeReportTab.toUpperCase()}</div>
          </div>
        </div>
      </div>

      {/* 1. 4 THẺ TỔNG THU CHI & LỢI NHUẬN */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Thẻ 1: Tổng Thu (Doanh Thu) */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border-l-4 border-l-emerald-600 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Tổng Thu (Doanh Thu)
            </span>
            <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {periodStats.totalRevenue.toLocaleString('vi-VN')}đ
          </div>
          <p className="text-xs text-slate-500">
            Giá trị trung bình: <span className="font-semibold text-slate-700">{periodStats.avgOrderValue.toLocaleString('vi-VN')}đ</span>/đơn
          </p>
        </div>

        {/* Thẻ 2: Tổng Chi (Chi Phí Vốn Ước Tính) */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border-l-4 border-l-amber-500 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Tổng Chi (Giá Vốn)
            </span>
            <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {periodStats.totalCost.toLocaleString('vi-VN')}đ
          </div>
          <p className="text-xs text-slate-500">Nguyên vật liệu theo món ({costRatioPct}% doanh thu)</p>
        </div>

        {/* Thẻ 3: Lợi Nhuận Gộp */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border-l-4 border-l-orange-500 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Tổng Dư / Lợi Nhuận
            </span>
            <span className="w-8 h-8 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {periodStats.netProfit.toLocaleString('vi-VN')}đ
          </div>
          <p className="text-xs text-emerald-700 font-semibold">Biên lợi nhuận thực tế: {profitMarginPct}%</p>
        </div>

        {/* Thẻ 4: Số Lượng Hóa Đơn */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border-l-4 border-l-blue-600 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Số Lượng Hóa Đơn
            </span>
            <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900">{periodStats.totalOrders} Đơn</div>
          <p className="text-xs text-emerald-700 font-semibold">
            {periodStats.completedOrdersCount} đơn đã giao thành công
          </p>
        </div>
      </div>

      {/* 2. THANH ĐIỀU HƯỚNG TAB & BỘ CÔNG CỤ NHẬP / XUẤT / IN BÁO CÁO */}
      <div className="no-print bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        {/* Nhóm Tabs chuyên đề */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <button
            onClick={() => setActiveReportTab('period')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
              activeReportTab === 'period'
                ? 'bg-orange-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Doanh Thu Theo Thời Gian</span>
          </button>

          <button
            onClick={() => setActiveReportTab('quarterly')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
              activeReportTab === 'quarterly'
                ? 'bg-orange-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Báo Cáo Tài Chính (Theo Quý & Năm)</span>
          </button>

          <button
            onClick={() => setActiveReportTab('products')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
              activeReportTab === 'products'
                ? 'bg-orange-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Thống Kê Theo Sản Phẩm</span>
          </button>

          <button
            onClick={() => setActiveReportTab('search')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
              activeReportTab === 'search'
                ? 'bg-orange-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>Tra Cứu Hóa Đơn Nâng Cao</span>
          </button>
        </div>

        {/* Nhóm Nút: Tải File Mẫu, Nhập File Excel, Xuất Báo Cáo Excel, In Báo Cáo / Xuất PDF */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleDownloadExcelTemplate}
            className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-medium transition flex items-center gap-1.5 shadow-2xs"
            title="Tải file Excel mẫu để điền dữ liệu món ăn"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải File Mẫu</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportExcel}
            accept=".xlsx, .xls, .csv"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-medium transition flex items-center gap-1.5 shadow-2xs"
            title="Nhập dữ liệu món ăn từ Excel nạp thẳng vào MySQL DB"
          >
            <Upload className="w-3.5 h-3.5 text-slate-600" />
            <span>Nhập Excel vào DB</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition flex items-center gap-1.5 shadow-2xs"
            title="Xuất báo cáo tài chính đầy đủ ra Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Xuất Báo Cáo Excel</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-medium transition flex items-center gap-1.5 shadow-2xs"
            title="In ấn hoặc lưu báo cáo PDF"
          >
            <Printer className="w-3.5 h-3.5 text-amber-300" />
            <span>In Báo Cáo / Xuất PDF</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 1. DOANH THU THEO KHOẢNG THỜI GIAN */}
      {/* ================================================================= */}
      {activeReportTab === 'period' && (
        <div className="space-y-5">

          {/* Thanh lọc mốc thời gian */}
          <div className="no-print bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-stone-600">Từ ngày:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="p-2 border border-stone-200 rounded-xl text-xs font-semibold outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-stone-600">Đến ngày:</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="p-2 border border-stone-200 rounded-xl text-xs font-semibold outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Các nút chọn nhanh */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-stone-400 font-medium mr-1">Xem nhanh:</span>
              <button
                onClick={() => setQuickRange('today')}
                className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 rounded-lg text-xs font-semibold text-stone-700 transition"
              >
                Hôm nay
              </button>
              <button
                onClick={() => setQuickRange('7days')}
                className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 rounded-lg text-xs font-semibold text-stone-700 transition"
              >
                7 ngày qua
              </button>
              <button
                onClick={() => setQuickRange('thisMonth')}
                className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 rounded-lg text-xs font-semibold text-stone-700 transition"
              >
                Tháng này
              </button>
              <button
                onClick={() => setQuickRange('all')}
                className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 rounded-lg text-xs font-semibold text-stone-700 transition"
              >
                Cả năm 2026
              </button>
            </div>
          </div>

          {/* BIỂU ĐỒ DOANH THU & PHƯƠNG THỨC THANH TOÁN */}
          <PeriodRevenueChart
            filteredOrders={periodStats.filteredOrders}
            startDate={startDate}
            endDate={endDate}
            totalRevenue={periodStats.totalRevenue}
            totalCost={periodStats.totalCost}
            netProfit={periodStats.netProfit}
            productCostMap={productCostMap}
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. BÁO CÁO TÀI CHÍNH (QUÝ / THÁNG 3 NĂM GẦN NHẤT / NĂM) */}
      {/* ================================================================= */}
      {activeReportTab === 'quarterly' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black text-stone-900">
                Tổng Hợp Doanh Thu & Tổng Dư Năm {selectedYear} (Và 3 Năm Gần Nhất {recent3Years.join(' - ')})
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Số liệu thật từ bảng <strong>orders</strong> &amp; <strong>order_items</strong> (đơn đã hoàn tất).
              </p>
            </div>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="no-print p-2 border border-stone-200 rounded-xl text-xs font-bold outline-none"
            >
              {recent3Years
                .slice()
                .reverse()
                .map((y) => (
                  <option key={y} value={String(y)}>
                    Năm Tài Chính {y}
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-3xl space-y-1">
              <span className="text-xs font-bold text-emerald-700">TỔNG TIỀN NĂM {selectedYear}</span>
              <div className="text-2xl font-black text-emerald-800">
                {quarterlyStats.totalRevenue.toLocaleString('vi-VN')}đ
              </div>
              <p className="text-[11px] text-emerald-600">
                Từ {quarterlyStats.totalOrders} đơn hoàn tất qua 4 Quý
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-5 rounded-3xl space-y-1">
              <span className="text-xs font-bold text-amber-700">TỔNG GIÁ VỐN NĂM {selectedYear}</span>
              <div className="text-2xl font-black text-amber-800">
                {quarterlyStats.totalCost.toLocaleString('vi-VN')}đ
              </div>
              <p className="text-[11px] text-amber-600">Tổng giá vốn nhập nguyên liệu từng món</p>
            </div>

            <div className="bg-orange-50 border border-orange-200 p-5 rounded-3xl space-y-1">
              <span className="text-xs font-bold text-orange-700">TỔNG DƯ (LỢI NHUẬN) NĂM {selectedYear}</span>
              <div className="text-2xl font-black text-orange-800">
                {quarterlyStats.totalProfit.toLocaleString('vi-VN')}đ
              </div>
              <p className="text-[11px] text-orange-600 font-bold">
                Biên lợi nhuận thực: {quarterlyStats.overallMargin}
              </p>
            </div>
          </div>

          {/* BIỂU ĐỒ BÁO CÁO TÀI CHÍNH 4 QUÝ */}
          <QuarterlyFinancialChart
            quarters={quarterlyStats.quarters}
            totalRevenue={quarterlyStats.totalRevenue}
            totalCost={quarterlyStats.totalCost}
            totalProfit={quarterlyStats.totalProfit}
            year={selectedYear}
          />

          {/* BẢNG 1: THỐNG KÊ THEO QUÝ */}
          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-stone-100 flex items-center justify-between bg-stone-50/70">
              <h4 className="text-xs font-black text-stone-900 uppercase tracking-wide">
                Bảng 1: Tổng Tiền &amp; Tổng Dư Theo Các Quý (Năm {selectedYear})
              </h4>
              <span className="text-[11px] font-bold text-stone-500">4 Quý</span>
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-100 text-[11px] font-bold text-stone-500">
                  <th className="py-3 px-4">Kỳ Báo Cáo</th>
                  <th className="py-3 px-4 text-center">Số Đơn</th>
                  <th className="py-3 px-4 text-right">Tổng Tiền (VNĐ)</th>
                  <th className="py-3 px-4 text-right">Giá Vốn (VNĐ)</th>
                  <th className="py-3 px-4 text-right">Tổng Dư / LN (VNĐ)</th>
                  <th className="py-3 px-4 text-center">Tỷ Suất LN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {quarterlyStats.quarters.map((q, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/60 transition">
                    <td className="py-3 px-4 font-bold text-stone-900">{q.quarter}</td>
                    <td className="py-3 px-4 text-center font-semibold">{q.orderCount}</td>
                    <td className="py-3 px-4 text-right font-black text-emerald-700">
                      {q.revenue.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-amber-700">
                      {q.cost.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-4 text-right font-black text-orange-600">
                      {q.profit.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-stone-600">{q.margin}</td>
                  </tr>
                ))}
                <tr className="bg-orange-50/70 font-black text-stone-900">
                  <td className="py-3 px-4">TỔNG CỘNG NĂM {selectedYear}</td>
                  <td className="py-3 px-4 text-center">{quarterlyStats.totalOrders}</td>
                  <td className="py-3 px-4 text-right text-emerald-800">
                    {quarterlyStats.totalRevenue.toLocaleString('vi-VN')}đ
                  </td>
                  <td className="py-3 px-4 text-right text-amber-800">
                    {quarterlyStats.totalCost.toLocaleString('vi-VN')}đ
                  </td>
                  <td className="py-3 px-4 text-right text-orange-700">
                    {quarterlyStats.totalProfit.toLocaleString('vi-VN')}đ
                  </td>
                  <td className="py-3 px-4 text-center">{quarterlyStats.overallMargin}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* BIỂU ĐỒ & BẢNG 2: THỐNG KÊ THEO THÁNG CỦA 3 NĂM GẦN NHẤT */}
          <Monthly3YearsChart monthlyRows={monthly3YearsStats} years={recent3Years} />

          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-stone-100 flex items-center justify-between bg-stone-50/70">
              <h4 className="text-xs font-black text-stone-900 uppercase tracking-wide">
                Bảng 2: Tổng Tiền &amp; Tổng Dư Theo Tháng Của 3 Năm Gần Nhất ({recent3Years.join(', ')})
              </h4>
              <span className="text-[11px] font-bold text-stone-500">12 Tháng × 3 Năm</span>
            </div>
            <table className="w-full text-left text-xs min-w-[780px]">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-100 text-[11px] font-bold text-stone-500">
                  <th className="py-3 px-4">Tháng</th>
                  {recent3Years.map((y) => (
                    <th key={`h-${y}`} className="py-3 px-3 text-right">
                      Thu / Dư {y}
                    </th>
                  ))}
                  <th className="py-3 px-4 text-right">Tổng Thu 3 Năm</th>
                  <th className="py-3 px-4 text-right">Tổng Dư 3 Năm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {monthly3YearsStats.map((row) => (
                  <tr key={row.month} className="hover:bg-stone-50/60 transition">
                    <td className="py-2.5 px-4 font-bold text-stone-900">Tháng {row.month}</td>
                    {recent3Years.map((y) => {
                      const cell = row.byYear[y];
                      return (
                        <td key={`${row.month}-${y}`} className="py-2.5 px-3 text-right">
                          <div className="font-bold text-emerald-700">
                            {cell.revenue.toLocaleString('vi-VN')}đ
                          </div>
                          <div className="text-[10px] font-semibold text-orange-600">
                            Dư: {cell.profit.toLocaleString('vi-VN')}đ ({cell.orderCount}đ)
                          </div>
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-4 text-right font-black text-stone-900">
                      {row.totalRevenue.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-2.5 px-4 text-right font-black text-orange-600">
                      {row.totalProfit.toLocaleString('vi-VN')}đ
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* BẢNG 3: TỔNG HỢP THEO NĂM */}
          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-stone-100 flex items-center justify-between bg-stone-50/70">
              <h4 className="text-xs font-black text-stone-900 uppercase tracking-wide">
                Bảng 3: Tổng Hợp Tổng Tiền &amp; Tổng Dư Theo Từng Năm ({recent3Years.join(' - ')})
              </h4>
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-100 text-[11px] font-bold text-stone-500">
                  <th className="py-3 px-4">Năm Tài Chính</th>
                  <th className="py-3 px-4 text-center">Số Đơn Hoàn Tất</th>
                  <th className="py-3 px-4 text-right">Tổng Tiền (VNĐ)</th>
                  <th className="py-3 px-4 text-right">Giá Vốn (VNĐ)</th>
                  <th className="py-3 px-4 text-right">Tổng Dư / LN (VNĐ)</th>
                  <th className="py-3 px-4 text-center">Biên LN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {yearlyStats.map((yr) => (
                  <tr key={yr.year} className="hover:bg-stone-50/60 transition">
                    <td className="py-3 px-4 font-black text-stone-900">Năm {yr.year}</td>
                    <td className="py-3 px-4 text-center font-bold">{yr.orderCount} đơn</td>
                    <td className="py-3 px-4 text-right font-black text-emerald-700">
                      {yr.revenue.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-amber-700">
                      {yr.cost.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-4 text-right font-black text-orange-600">
                      {yr.profit.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-4 text-center font-bold">{yr.margin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 3. THỐNG KÊ TOP 10 SẢN PHẨM THEO THÁNG / QUÝ / NĂM (2 CARD SONG SONG) */}
      {/* ================================================================= */}
      {activeReportTab === 'products' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
          {/* CARD TRÁI: BẢNG THỐNG KÊ SẢN PHẨM THEO QUÝ / THÁNG / NĂM */}
          <div className="xl:col-span-7 min-w-0 bg-white p-4 sm:p-5 rounded-2xl border border-stone-200/90 shadow-xs flex flex-col justify-between gap-4 overflow-hidden">
            <div className="space-y-3.5">
              {/* Tiêu đề Card Trái */}
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-stone-900 leading-snug">
                  Thống Kê Sản Phẩm Theo{' '}
                  {productPeriodMode === 'month'
                    ? 'Tháng'
                    : productPeriodMode === 'year'
                    ? 'Năm'
                    : 'Quý'}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {showAllProducts
                    ? `Tất cả ${productSalesStats.displayed.length} món ăn`
                    : 'Top 10'}{' '}
                  theo tổng tiền bán •{' '}
                  {productPeriodMode === 'year'
                    ? 'tất cả các năm'
                    : `năm ${productSalesStats.targetYearNum}`}{' '}
                  • Chỉ tính đơn đã giao
                </p>
              </div>

              {/* Hàng 1: Segmented Tabs (Tháng / Quý / Năm) + Năm Dropdown */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200/70 text-xs font-semibold">
                  {[
                    { id: 'month', label: 'Tháng' },
                    { id: 'quarter', label: 'Quý' },
                    { id: 'year', label: 'Năm' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setProductPeriodMode(tab.id);
                        setSelectedProductFilter('all');
                      }}
                      className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                        productPeriodMode === tab.id
                          ? 'bg-white text-stone-900 font-bold shadow-2xs'
                          : 'text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {productPeriodMode !== 'year' && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-medium text-stone-500">Năm</span>
                    <select
                      value={inputYear}
                      onChange={(e) => {
                        setInputYear(e.target.value);
                        setSelectedProductFilter('all');
                      }}
                      className="px-3 py-1.5 bg-white border border-stone-200 rounded-xl font-bold text-stone-800 outline-none focus:border-orange-500 cursor-pointer"
                    >
                      {availableProductYears.map((y) => (
                        <option key={y} value={String(y)}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Hàng 2: Toggle Top 10/Tất cả (trái) & Xuất Excel + Dropdown Sản Phẩm (phải) */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAllProducts((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-xl font-semibold text-xs transition inline-flex items-center gap-1.5 border cursor-pointer ${
                    showAllProducts
                      ? 'bg-orange-50 border-orange-300 text-orange-700'
                      : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    {showAllProducts
                      ? 'Thu gọn Top 10'
                      : `Xem tất cả (${productSalesStats.rankedItems.length})`}
                  </span>
                </button>

                <div className="flex flex-wrap items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={handleExportProductStatsExcel}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl inline-flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
                    title="Xuất bảng thống kê sản phẩm ra file Excel"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Xuất Excel</span>
                  </button>

                  <select
                    value={selectedProductFilter}
                    onChange={(e) => setSelectedProductFilter(e.target.value)}
                    className="px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-semibold text-stone-700 outline-none focus:border-orange-500 min-w-[165px] max-w-[230px] cursor-pointer"
                    title="Lọc xem riêng 1 sản phẩm trên biểu đồ"
                  >
                    <option value="all">Tất cả</option>
                    {productSalesStats.top10.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.rank}. {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Bảng Dữ Liệu Chính */}
              <div className="overflow-x-auto max-h-[500px] overflow-y-auto border-b border-stone-100 pb-1">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="sticky top-0 z-20 bg-stone-50/95 backdrop-blur-xs border-y border-stone-200/80 text-stone-500 uppercase font-bold text-[10px]">
                    <tr>
                      <th
                        className={`py-2.5 px-2 sticky left-0 bg-stone-50/95 z-30 ${
                          productPeriodMode === 'month'
                            ? 'min-w-[175px]'
                            : 'min-w-[135px] max-w-[165px]'
                        }`}
                      >
                        SẢN PHẨM
                      </th>
                      {productSalesStats.periodBuckets.map((b) => (
                        <th
                          key={b.key}
                          className={`py-2.5 text-right whitespace-nowrap font-bold ${
                            productPeriodMode === 'month' ? 'px-2.5' : 'px-1.5'
                          }`}
                        >
                          {b.label}
                        </th>
                      ))}
                      <th className="py-2.5 px-2 text-right whitespace-nowrap font-extrabold text-stone-700">
                        TỔNG CỘNG
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {productSalesStats.displayed.map((item) => {
                      const topIdx = productSalesStats.top10.findIndex(
                        (t) => t.id === item.id
                      );
                      const dotColor =
                        topIdx >= 0
                          ? TOP_PRODUCT_COLORS[topIdx % TOP_PRODUCT_COLORS.length]
                          : '#a8a29e';
                      const isSelectedRow = selectedProductFilter === item.id;
                      const isHoveredRow = hoveredProductId === item.id;

                      return (
                        <tr
                          key={item.id}
                          onMouseEnter={() => setHoveredProductId(item.id)}
                          onMouseLeave={() => setHoveredProductId(null)}
                          className={`transition ${
                            isSelectedRow
                              ? 'bg-sky-50/70'
                              : isHoveredRow
                              ? 'bg-stone-50'
                              : 'hover:bg-stone-50/60'
                          }`}
                        >
                          {/* Tên sản phẩm + Đã bán & Xem biểu đồ */}
                          <td
                            className={`py-2.5 px-2 sticky left-0 z-10 transition ${
                              productPeriodMode === 'month' ? '' : 'max-w-[165px]'
                            } ${
                              isSelectedRow
                                ? 'bg-sky-50/95'
                                : isHoveredRow
                                ? 'bg-stone-50'
                                : 'bg-white'
                            }`}
                          >
                            <div className="flex items-start gap-1.5">
                              <span
                                className="w-2 h-2 rounded-full shrink-0 mt-1"
                                style={{ backgroundColor: dotColor }}
                              ></span>
                              <span className="font-bold text-stone-900 leading-snug text-[11px] line-clamp-2">
                                {item.rank}. {item.name}
                              </span>
                            </div>
                            <div className="text-[10px] text-stone-400 mt-0.5 pl-3.5 flex flex-wrap items-center gap-1">
                              <span>SL: {item.periodQty}</span>
                              {topIdx >= 0 && (
                                <>
                                  <span>•</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedProductFilter(
                                        isSelectedRow ? 'all' : item.id
                                      )
                                    }
                                    className={`font-semibold transition cursor-pointer ${
                                      isSelectedRow
                                        ? 'text-rose-600 hover:underline'
                                        : 'text-stone-500 hover:text-orange-600 hover:underline'
                                    }`}
                                  >
                                    {isSelectedRow ? 'Bỏ lọc' : 'Biểu đồ'}
                                  </button>
                                </>
                              )}
                            </div>
                          </td>

                          {/* Doanh thu theo từng Quý / Tháng / Năm */}
                          {productSalesStats.periodBuckets.map((b) => {
                            const rev = item.buckets[b.key]?.rev || 0;
                            const qty = item.buckets[b.key]?.qty || 0;
                            return (
                              <td
                                key={b.key}
                                title={`${item.name} (${b.fullLabel}): ${qty} phần • ${rev.toLocaleString('vi-VN')}đ`}
                                className={`py-2.5 text-right whitespace-nowrap tabular-nums text-[11px] ${
                                  productPeriodMode === 'month' ? 'px-2.5' : 'px-1.5'
                                } ${
                                  rev > 0 ? 'text-stone-700 font-medium' : 'text-stone-300'
                                }`}
                              >
                                {rev.toLocaleString('vi-VN')}đ
                              </td>
                            );
                          })}

                          {/* Tổng cộng */}
                          <td className="py-2.5 px-2 text-right whitespace-nowrap font-extrabold text-stone-900 tabular-nums text-[11px]">
                            {item.periodRev.toLocaleString('vi-VN')}đ
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>

                  <tfoot className="bg-stone-50/90 border-t border-stone-200 font-extrabold text-stone-900 text-[11px]">
                    <tr>
                      <td className="py-2.5 px-2 sticky left-0 bg-stone-50/95 z-10">
                        Tổng ({showAllProducts ? productSalesStats.displayed.length : 'Top 10'})
                      </td>
                      {productSalesStats.periodBuckets.map((b) => {
                        const bucketRev =
                          productSalesStats.displayedTotals.buckets[b.key]?.rev || 0;
                        return (
                          <td
                            key={b.key}
                            className={`py-2.5 text-right whitespace-nowrap tabular-nums text-stone-800 ${
                              productPeriodMode === 'month' ? 'px-2.5' : 'px-1.5'
                            }`}
                          >
                            {bucketRev.toLocaleString('vi-VN')}đ
                          </td>
                        );
                      })}
                      <td className="py-2.5 px-2 text-right whitespace-nowrap text-orange-600 tabular-nums">
                        {productSalesStats.displayedTotals.periodRev.toLocaleString('vi-VN')}đ
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Chân Card Trái */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-400">
              <span>
                Đang hiển thị <strong className="text-stone-600">{productSalesStats.displayed.length}</strong> /{' '}
                {productSalesStats.rankedItems.length} sản phẩm
              </span>
              <span>
                Tổng hợp từ <strong className="text-stone-600">{productSalesStats.matchedOrdersCount}</strong> đơn đã giao (completed)
              </span>
            </div>
          </div>

          {/* CARD PHẢI: BIỂU ĐỒ 4 QUÝ x 10 CỘT SẢN PHẨM */}
          <div className="xl:col-span-5 min-w-0">
            <ProductTop10BarChart
              top10Products={productSalesStats.top10}
              periodBuckets={productSalesStats.periodBuckets}
              periodMode={productPeriodMode}
              selectedYear={String(productSalesStats.targetYearNum)}
              selectedProductId={selectedProductFilter}
              onSelectProduct={setSelectedProductFilter}
              hoveredProductId={hoveredProductId}
              setHoveredProductId={setHoveredProductId}
              productLimit={10}
            />
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. TRA CỨU HÓA ĐƠN NÂNG CAO (BIỂU THỨC AND / OR / < / > / <= / >=) */}
      {/* ================================================================= */}
      {activeReportTab === 'search' && (
        <div className="space-y-6">
          {/* Hộp bộ lọc & Expression Query Builder */}
          <div className="no-print bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-stone-900 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-orange-600" />
                <span>Tra Cứu Hóa Đơn Nâng Cao (Toán Tử AND, OR, &lt;, &gt;, &lt;=, &gt;=)</span>
              </h3>

              <div className="flex flex-wrap gap-1.5">
                {[
                  {
                    label: 'tong_tien >= 150000 AND trang_thai = completed',
                    expr: 'tong_tien >= 150000 AND trang_thai = completed',
                  },
                  {
                    label: '(tong_tien > 120000 AND thanh_toan = vietqr) OR giam_gia >= 20000',
                    expr: '(tong_tien > 120000 AND thanh_toan = vietqr) OR giam_gia >= 20000',
                  },
                  {
                    label: 'tong_tien < 100000 OR trang_thai = pending',
                    expr: 'tong_tien < 100000 OR trang_thai = pending',
                  },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setAdvExpression(preset.expr);
                      setBackendSearchOrders(null);
                    }}
                    className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Multi-Condition Builder */}
            <div className="space-y-2">
              {advRules.map((rule, idx) => (
                <div
                  key={rule.id}
                  className="flex flex-wrap items-center gap-2 bg-stone-50 p-2 rounded-2xl border border-stone-200"
                >
                  {idx === 0 ? (
                    <span className="w-16 text-center text-[11px] font-black text-stone-500 uppercase">
                      WHERE
                    </span>
                  ) : (
                    <select
                      value={rule.logic}
                      onChange={(e) => handleUpdateOrderRule(rule.id, { logic: e.target.value })}
                      className="w-16 px-2 py-1.5 bg-orange-100 text-orange-800 font-black text-xs rounded-xl border border-orange-200 outline-none"
                    >
                      <option value="AND">AND</option>
                      <option value="OR">OR</option>
                    </select>
                  )}

                  <select
                    value={rule.field}
                    onChange={(e) => handleUpdateOrderRule(rule.id, { field: e.target.value })}
                    className="px-2.5 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-bold text-stone-800 outline-none"
                  >
                    {ORDER_SEARCH_FIELDS.map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.label} ({f.key})
                      </option>
                    ))}
                  </select>

                  <select
                    value={rule.operator}
                    onChange={(e) => handleUpdateOrderRule(rule.id, { operator: e.target.value })}
                    className="px-2.5 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-black text-orange-700 outline-none"
                  >
                    {rule.fieldType === 'number' ? (
                      <>
                        <option value="<">&lt;</option>
                        <option value="<=">&lt;=</option>
                        <option value=">">&gt;</option>
                        <option value=">=">&gt;=</option>
                        <option value="=">=</option>
                        <option value="!=">!=</option>
                      </>
                    ) : (
                      <>
                        <option value="=">= (Bằng)</option>
                        <option value="!=">!= (Khác)</option>
                        <option value="LIKE">LIKE (Chứa)</option>
                        <option value=">=">&gt;=</option>
                        <option value="<=">&lt;=</option>
                      </>
                    )}
                  </select>

                  <input
                    type="text"
                    value={rule.value}
                    onChange={(e) => handleUpdateOrderRule(rule.id, { value: e.target.value })}
                    placeholder="Giá trị điều kiện..."
                    className="flex-1 min-w-[140px] px-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-semibold outline-none focus:border-orange-500"
                  />

                  {advRules.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOrderRule(rule.id)}
                      className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleAddOrderRule}
                  className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm điều kiện (AND / OR)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSyncOrderRules(advRules)}
                  className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition"
                >
                  Ghép thành biểu thức
                </button>
                <button
                  type="button"
                  onClick={handleRunBackendOrderQuery}
                  disabled={isQueryingBackend || !parsedOrderExpression.expr}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition"
                >
                  {isQueryingBackend ? 'Đang truy vấn MySQL...' : 'Truy vấn SQL MySQL'}
                </button>
                {(advExpression || backendSearchOrders) && (
                  <button
                    type="button"
                    onClick={() => {
                      setAdvExpression('');
                      setBackendSearchOrders(null);
                    }}
                    className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold transition"
                  >
                    Xóa biểu thức
                  </button>
                )}
              </div>
            </div>

            {/* Ô nhập biểu thức trực tiếp */}
            <div className="space-y-1">
              <input
                type="text"
                value={advExpression}
                onChange={(e) => {
                  setAdvExpression(e.target.value);
                  setBackendSearchOrders(null);
                }}
                placeholder='Biểu thức trực tiếp: vd (tong_tien >= 150000 AND trang_thai = completed) OR thanh_toan = vietqr'
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-semibold text-stone-800 outline-none focus:bg-white focus:border-orange-500"
              />
              {parsedOrderExpression.error && (
                <p className="text-[11px] font-bold text-red-600">
                  Lỗi cú pháp: {parsedOrderExpression.error}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-stone-100">
              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1">
                  Từ khóa nhanh (Mã, Tên, SĐT):
                </label>
                <input
                  type="text"
                  placeholder="Mã đơn, Tên khách, SĐT..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full p-2 border border-stone-200 rounded-xl text-xs outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1">
                  Khoảng giá thanh toán (VNĐ):
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    placeholder="Từ giá"
                    value={priceFrom}
                    onChange={(e) => setPriceFrom(e.target.value)}
                    className="w-1/2 p-2 border border-stone-200 rounded-xl text-xs font-semibold outline-none focus:border-orange-500"
                  />
                  <span className="text-stone-400 text-xs">-</span>
                  <input
                    type="number"
                    placeholder="Đến giá"
                    value={priceTo}
                    onChange={(e) => setPriceTo(e.target.value)}
                    className="w-1/2 p-2 border border-stone-200 rounded-xl text-xs font-semibold outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1">Trạng thái đơn:</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full p-2 border border-stone-200 rounded-xl text-xs font-medium outline-none"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="completed">Đã hoàn tất</option>
                  <option value="confirmed">Bếp đang làm</option>
                  <option value="shipping">Đang ship</option>
                  <option value="pending">Chờ duyệt</option>
                  <option value="cancelled">Đã hủy</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1">Hình thức thanh toán:</label>
                <select
                  value={filterPayment}
                  onChange={(e) => setFilterPayment(e.target.value)}
                  className="w-full p-2 border border-stone-200 rounded-xl text-xs font-medium outline-none"
                >
                  <option value="all">Tất cả phương thức</option>
                  <option value="vietqr">Chuyển khoản VietQR</option>
                  <option value="cod">Tiền mặt khi nhận (COD)</option>
                  <option value="momo">Ví MoMo</option>
                  <option value="vnpay">Cổng VNPay</option>
                </select>
              </div>
            </div>
          </div>

          {/* BIỂU ĐỒ THỐNG KÊ KẾT QUẢ TRA CỨU HÓA ĐƠN */}
          {advancedSearchResults.length > 0 && (
            <AdvancedSearchChart searchResults={advancedSearchResults} />
          )}

          {/* Bảng kết quả tra cứu */}
          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-x-auto">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="text-xs font-black text-stone-800">
                Danh Sách Hóa Đơn Thỏa Điều Kiện ({advancedSearchResults.length} đơn)
                {Array.isArray(backendSearchOrders) && (
                  <span className="ml-2 text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                    Đã lọc bằng SQL MySQL
                  </span>
                )}
              </h3>
            </div>

            <table className="w-full text-left text-xs min-w-[680px]">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-100 text-[11px] font-bold text-stone-500">
                  <th className="py-3 px-4">Mã Đơn</th>
                  <th className="py-3 px-4">Ngày Đặt</th>
                  <th className="py-3 px-4">Khách Hàng</th>
                  <th className="py-3 px-4">Số Điện Thoại</th>
                  <th className="py-3 px-4">Hình Thức</th>
                  <th className="py-3 px-4">Trạng Thái</th>
                  <th className="py-3 px-4 text-right">Tổng Tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {advancedSearchResults.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-stone-400">
                      Không tìm thấy hóa đơn nào phù hợp với biểu thức điều kiện hiện tại!
                    </td>
                  </tr>
                ) : (
                  advancedSearchResults.map((ord) => (
                    <tr key={ord.id} className="hover:bg-stone-50/60 transition">
                      <td className="py-3 px-4 font-black text-stone-900">#{ord.id}</td>
                      <td className="py-3 px-4 text-stone-500">{ord.orderDate}</td>
                      <td className="py-3 px-4 font-bold">{ord.customerName}</td>
                      <td className="py-3 px-4 text-stone-500">{ord.customerPhone}</td>
                      <td className="py-3 px-4 uppercase text-[10px] font-bold text-stone-500">
                        {ord.paymentMethod}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-bold bg-stone-100 px-2 py-0.5 rounded-full text-stone-600">
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-black text-orange-600">
                        {(Number(ord.totalAmount) || 0).toLocaleString('vi-VN')}đ
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
