import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Ticket,
  TicketPercent,
  Plus,
  X,
  Calendar,
  DollarSign,
  Check,
  Copy,
  Tag,
  Gift,
  Receipt,
  Sparkles,
  Layers,
  ChevronRight,
  Trash2,
  Edit3,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  Users,
  RefreshCw,
  Percent,
} from 'lucide-react';

export default function AdminVouchers() {
  const {
    products,
    vouchers,
    addVoucher,
    deleteVoucher,
    showToast,
    // CTKM 3 Loại
    productPromotions,
    addProductPromotion,
    updateProductPromotion,
    deleteProductPromotion,
    toggleProductPromotionStatus,
    toggleProductInPromotion,
    invoiceTiers,
    updateInvoiceTier,
    toggleInvoiceTier,
    singleUseCampaigns,
    createSingleUseCampaign,
    deleteSingleUseCampaign,
    toggleSingleUseVoucher,
  } = useApp();

  // Navigation main-sub tabs:
  // 'product' = Tab 1: Khuyến Mãi Theo SP (Noel from date to date)
  // 'invoice' = Tab 2: Theo Mức Hóa Đơn (3 mức 200k, 500k, 1tr)
  // 'single_use' = Tab 3: Voucher Xài 1 Lần (100 voucher, 30 ngày)
  // 'general' = Mã Giảm Giá Đại Trà
  const [activeTab, setActiveTab] = useState('product');

  // Copy helper
  const [copiedCode, setCopiedCode] = useState(null);
  const handleCopy = (codeText, label = 'mã voucher') => {
    try {
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(codeText);
      }
    } catch (e) {
      // fallback
    }
    setCopiedCode(codeText);
    showToast(`Đã sao chép ${label}: ${codeText}`);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  // -------------------------------------------------------------
  // TAB 1: KHUYẾN MÃI THEO SẢN PHẨM (NOEL FROM DATE TO DATE)
  // -------------------------------------------------------------
  const [selectedPromoId, setSelectedPromoId] = useState(
    productPromotions[0]?.id || 'CTKM-SP-NOEL'
  );
  const [isAddPromoModalOpen, setIsAddPromoModalOpen] = useState(false);
  const [isAddProductToPromoModalOpen, setIsAddProductToPromoModalOpen] = useState(false);
  const [promoSearchProduct, setPromoSearchProduct] = useState('');

  // Form tạo CTKM theo SP mới
  const [newPromoName, setNewPromoName] = useState('');
  const [newPromoStartDate, setNewPromoStartDate] = useState('2026-12-01');
  const [newPromoEndDate, setNewPromoEndDate] = useState('2026-12-25');
  const [newPromoDiscount, setNewPromoDiscount] = useState(20);
  const [newPromoDesc, setNewPromoDesc] = useState('');
  const [newPromoSelectedProds, setNewPromoSelectedProds] = useState(['BT-01', 'CB-01']);

  const currentPromo = useMemo(() => {
    return (
      productPromotions.find((p) => p.id === selectedPromoId) ||
      productPromotions[0] ||
      null
    );
  }, [productPromotions, selectedPromoId]);

  const promoProducts = useMemo(() => {
    if (!currentPromo || !currentPromo.appliedProductIds) return [];
    return products.filter((p) => currentPromo.appliedProductIds.includes(p.id));
  }, [products, currentPromo]);

  const handleCreateProductPromo = (e) => {
    e.preventDefault();
    if (!newPromoName.trim()) {
      showToast('Vui lòng nhập tên chương trình khuyến mãi!', 'error');
      return;
    }
    if (!newPromoStartDate || !newPromoEndDate) {
      showToast('Vui lòng chọn thời gian bắt đầu và kết thúc!', 'error');
      return;
    }

    addProductPromotion({
      name: newPromoName.trim(),
      type: 'product',
      startDate: newPromoStartDate,
      endDate: newPromoEndDate,
      discountType: 'percent',
      discountValue: Number(newPromoDiscount),
      bannerTag: `Ưu đãi ${newPromoDiscount}%`,
      description: newPromoDesc.trim() || `Giảm ${newPromoDiscount}% cho các món ăn vặt được chọn`,
      appliedProductIds: newPromoSelectedProds,
    });

    setIsAddPromoModalOpen(false);
    setNewPromoName('');
    setNewPromoDesc('');
  };

  // -------------------------------------------------------------
  // TAB 2: THEO MỨC HÓA ĐƠN (3 MỨC 200K, 500K, 1TR)
  // -------------------------------------------------------------
  const [editingTier, setEditingTier] = useState(null);
  const [simCartAmount, setSimCartAmount] = useState(550000); // Công cụ giả lập giỏ hàng

  const simResult = useMemo(() => {
    const eligibleTiers = invoiceTiers
      .filter((t) => t.active && simCartAmount >= t.minOrder)
      .sort((a, b) => b.minOrder - a.minOrder);
    const bestTier = eligibleTiers[0] || null;

    // Tìm bậc tiếp theo để gợi ý
    const nextTier = invoiceTiers
      .filter((t) => t.active && t.minOrder > simCartAmount)
      .sort((a, b) => a.minOrder - b.minOrder)[0];

    return { bestTier, nextTier };
  }, [invoiceTiers, simCartAmount]);

  const handleSaveTier = (e) => {
    e.preventDefault();
    if (!editingTier) return;
    updateInvoiceTier(editingTier.id, {
      title: editingTier.title,
      minOrder: Number(editingTier.minOrder),
      discountValue: Number(editingTier.discountValue),
      gift: editingTier.gift,
      description: editingTier.description,
    });
    setEditingTier(null);
  };

  // -------------------------------------------------------------
  // TAB 3: VOUCHER XÀI 1 LẦN (100 VOUCHER, 30 NGÀY)
  // -------------------------------------------------------------
  const [selectedCampaignId, setSelectedCampaignId] = useState(
    singleUseCampaigns[0]?.id || 'CAMPAIGN-NOEL-100'
  );
  const [voucherFilter, setVoucherFilter] = useState('all'); // 'all' | 'unused' | 'used'
  const [voucherSearch, setVoucherSearch] = useState('');
  const [isAddCampaignModalOpen, setIsAddCampaignModalOpen] = useState(false);

  // Form tạo chiến dịch 100 voucher mới
  const [newCampaignTitle, setNewCampaignTitle] = useState('Đợt 100 Voucher Giáng Sinh Dùng 1 Lần');
  const [newCampaignPrefix, setNewCampaignPrefix] = useState('NOEL1X');
  const [newCampaignCount, setNewCampaignCount] = useState(100);
  const [newCampaignDays, setNewCampaignDays] = useState(30);
  const [newCampaignDiscount, setNewCampaignDiscount] = useState(30000);
  const [newCampaignMinOrder, setNewCampaignMinOrder] = useState(100000);
  const [newCampaignDesc, setNewCampaignDesc] = useState('');

  const currentCampaign = useMemo(() => {
    return (
      singleUseCampaigns.find((c) => c.id === selectedCampaignId) ||
      singleUseCampaigns[0] ||
      null
    );
  }, [singleUseCampaigns, selectedCampaignId]);

  const filteredSingleVouchers = useMemo(() => {
    if (!currentCampaign || !currentCampaign.vouchers) return [];
    let list = currentCampaign.vouchers;

    if (voucherFilter === 'unused') {
      list = list.filter((v) => !v.isUsed);
    } else if (voucherFilter === 'used') {
      list = list.filter((v) => v.isUsed);
    }

    if (voucherSearch.trim()) {
      const q = voucherSearch.trim().toLowerCase();
      list = list.filter(
        (v) =>
          v.code.toLowerCase().includes(q) ||
          (v.usedBy && v.usedBy.toLowerCase().includes(q)) ||
          (v.orderId && v.orderId.toLowerCase().includes(q))
      );
    }

    return list;
  }, [currentCampaign, voucherFilter, voucherSearch]);

  const handleCreateCampaign = (e) => {
    e.preventDefault();
    createSingleUseCampaign({
      title: newCampaignTitle,
      prefix: newCampaignPrefix,
      totalCount: newCampaignCount,
      validDays: newCampaignDays,
      discountValue: newCampaignDiscount,
      minOrder: newCampaignMinOrder,
      description: newCampaignDesc,
    });
    setIsAddCampaignModalOpen(false);
  };

  // Xuất danh sách 100 mã voucher ra file TXT
  const handleExportVouchers = () => {
    if (!currentCampaign) return;
    const content = [
      `DANH SÁCH ${currentCampaign.totalCount} VOUCHER DÙNG 1 LẦN`,
      `Chiến dịch: ${currentCampaign.title}`,
      `Thời hạn: ${currentCampaign.validDays} ngày (Từ ${currentCampaign.startDate} đến ${currentCampaign.expiryDate})`,
      `Giá trị giảm: ${currentCampaign.discountValue.toLocaleString('vi-VN')}đ (Đơn tối thiểu ${currentCampaign.minOrder.toLocaleString('vi-VN')}đ)`,
      `Quy tắc: Mỗi mã chỉ xài đúng 1 lần duy nhất`,
      `------------------------------------------------------------`,
      ...currentCampaign.vouchers.map(
        (v, idx) =>
          `${String(idx + 1).padStart(3, '0')}. Mã: ${v.code} | Trạng thái: ${
            v.isUsed ? `ĐÃ DÙNG (${v.usedBy} - ${v.usedAt} - ${v.orderId})` : 'CHƯA SỬ DỤNG'
          }`
      ),
    ].join('\r\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Danh_Sach_${currentCampaign.totalCount}_Voucher_${currentCampaign.prefix}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất file ${currentCampaign.totalCount} voucher dùng 1 lần thành công!`);
  };

  // -------------------------------------------------------------
  // TAB 4: MÃ GIẢM GIÁ ĐẠI TRÀ (GENERAL VOUCHERS)
  // -------------------------------------------------------------
  const [isGeneralModalOpen, setIsGeneralModalOpen] = useState(false);
  const [generalCode, setGeneralCode] = useState('');
  const [generalName, setGeneralName] = useState('');
  const [generalType, setGeneralType] = useState('fixed');
  const [generalValue, setGeneralValue] = useState(30000);
  const [generalMinOrder, setGeneralMinOrder] = useState(100000);
  const [generalExpiry, setGeneralExpiry] = useState('2026-12-31');
  const [generalDesc, setGeneralDesc] = useState('');

  const handleCreateGeneralVoucher = (e) => {
    e.preventDefault();
    if (!generalCode.trim()) {
      showToast('Vui lòng nhập mã code voucher!', 'error');
      return;
    }
    addVoucher({
      code: generalCode.trim().toUpperCase(),
      name: generalName.trim() || `Giảm ${Number(generalValue).toLocaleString('vi-VN')}đ`,
      type: generalType,
      value: Number(generalValue),
      minOrder: Number(generalMinOrder),
      maxDiscount: generalType === 'percent' ? 40000 : Number(generalValue),
      expiry: generalExpiry,
      description:
        generalDesc.trim() || `Áp dụng cho đơn từ ${Number(generalMinOrder).toLocaleString('vi-VN')}đ`,
    });
    setIsGeneralModalOpen(false);
    setGeneralCode('');
    setGeneralName('');
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Overview & KPI Bar */}
      <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
              <TicketPercent className="w-5 h-5" />
            </div>
            <h2 className="text-base font-black text-stone-900">
              Quản Lý Chương Trình Khuyến Mãi (CTKM)
            </h2>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Hệ thống quản lý 3 loại khuyến mãi: Theo sản phẩm (from-to date), Theo 3 mức hóa đơn, và Voucher phát hành dùng 1 lần.
          </p>
        </div>

        {/* Quick action buttons depending on tab */}
        <div className="flex items-center gap-2">
          {activeTab === 'product' && (
            <button
              onClick={() => setIsAddPromoModalOpen(true)}
              className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo CTKM Theo SP Mới</span>
            </button>
          )}

          {activeTab === 'single_use' && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportVouchers}
                className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 border border-stone-200"
                title="Xuất file danh sách 100 mã voucher"
              >
                <Download className="w-4 h-4 text-stone-600" />
                <span>Xuất File 100 Mã</span>
              </button>
              <button
                onClick={() => setIsAddCampaignModalOpen(true)}
                className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Phát Hành 100 Mã Mới</span>
              </button>
            </div>
          )}

          {activeTab === 'general' && (
            <button
              onClick={() => setIsGeneralModalOpen(true)}
              className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo Mã Đại Trà</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div
          onClick={() => setActiveTab('product')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${
            activeTab === 'product'
              ? 'bg-orange-50/80 border-orange-400 ring-2 ring-orange-200'
              : 'bg-white border-stone-200 hover:border-orange-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wide">
              Khuyến Mãi Sản Phẩm
            </span>
            <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-black text-stone-900 mt-2">
            {productPromotions.length} <span className="text-xs font-semibold text-stone-500">chiến dịch</span>
          </p>
          <p className="text-[11px] text-orange-600 font-semibold mt-1 flex items-center gap-1">
            <span>🎄 Noel 2026: Giảm 20%</span>
          </p>
        </div>

        <div
          onClick={() => setActiveTab('invoice')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${
            activeTab === 'invoice'
              ? 'bg-blue-50/80 border-blue-400 ring-2 ring-blue-200'
              : 'bg-white border-stone-200 hover:border-blue-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wide">
              Mức Hóa Đơn
            </span>
            <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-black text-stone-900 mt-2">
            3 <span className="text-xs font-semibold text-stone-500">mức bậc thang</span>
          </p>
          <p className="text-[11px] text-blue-600 font-semibold mt-1">
            200K (-20K) • 500K (-60K) • 1Tr (-150K)
          </p>
        </div>

        <div
          onClick={() => setActiveTab('single_use')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${
            activeTab === 'single_use'
              ? 'bg-purple-50/80 border-purple-400 ring-2 ring-purple-200'
              : 'bg-white border-stone-200 hover:border-purple-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wide">
              Voucher 1 Lần
            </span>
            <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-black text-stone-900 mt-2">
            100 <span className="text-xs font-semibold text-stone-500">voucher / 30 ngày</span>
          </p>
          <p className="text-[11px] text-purple-600 font-semibold mt-1 flex items-center justify-between">
            <span>Đã dùng: 38/100</span>
            <span className="text-emerald-600 font-bold">Còn: 62</span>
          </p>
        </div>

        <div
          onClick={() => setActiveTab('general')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${
            activeTab === 'general'
              ? 'bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-200'
              : 'bg-white border-stone-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wide">
              Voucher Đại Trà
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Gift className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-black text-stone-900 mt-2">
            {vouchers.length} <span className="text-xs font-semibold text-stone-500">mã kích hoạt</span>
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">
            ANVAT50 • FREESHIP • BANHTRANG15
          </p>
        </div>
      </div>

      {/* 2. Thanh Điều Hướng Các Loại Khuyến Mãi */}
      <div className="bg-white p-2 rounded-2xl border border-stone-200 shadow-xs flex flex-wrap gap-1.5 text-xs font-bold">
        <button
          onClick={() => setActiveTab('product')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-2 ${
            activeTab === 'product'
              ? 'bg-orange-600 text-white shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>Khuyến Mãi Theo Sản Phẩm</span>
        </button>

        <button
          onClick={() => setActiveTab('invoice')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-2 ${
            activeTab === 'invoice'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Chiết Khấu Theo Hóa Đơn</span>
        </button>

        <button
          onClick={() => setActiveTab('single_use')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-2 ${
            activeTab === 'single_use'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Ticket className="w-4 h-4" />
          <span>Voucher Sử Dụng 1 Lần</span>
        </button>

        <button
          onClick={() => setActiveTab('general')}
          className={`flex-1 sm:flex-initial px-3.5 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 ${
            activeTab === 'general'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-stone-500 hover:bg-stone-100'
          }`}
        >
          <Gift className="w-3.5 h-3.5" />
          <span>Mã Giảm Giá Đại Trà ({vouchers.length})</span>
        </button>
      </div>

      {/* ============================================================ */}
      {/* 3. NỘI DUNG CHI TIẾT TỪNG TAB (MAIN - SUB STRUCTURE)           */}
      {/* ============================================================ */}

      {/* ------------------------------------------------------------ */}
      {/* TAB 1: KHUYẾN MÃI THEO SẢN PHẨM (NOEL FROM DATE TO DATE)     */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'product' && (
        <div className="space-y-6">
          {/* MAIN SECTION: Danh sách các chương trình khuyến mãi theo sản phẩm */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-stone-900 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                  DANH SÁCH CHƯƠNG TRÌNH KHUYẾN MÃI THEO SẢN PHẨM
                </h3>
                <p className="text-xs text-stone-500">
                  Chọn một chương trình bên dưới để xem và cấu hình danh sách sản phẩm áp dụng.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {productPromotions.map((promo) => {
                const isSelected = promo.id === selectedPromoId;
                const isNoel = promo.id === 'CTKM-SP-NOEL';

                return (
                  <div
                    key={promo.id}
                    onClick={() => setSelectedPromoId(promo.id)}
                    className={`p-5 rounded-3xl border transition cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'bg-white border-orange-500 ring-2 ring-orange-200 shadow-md'
                        : 'bg-white border-stone-200 hover:border-orange-300 shadow-xs'
                    }`}
                  >
                    {/* Top banner tag */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-black text-orange-700 bg-orange-100/90 px-3 py-1 rounded-xl">
                        {promo.bannerTag || 'Chương trình ưu đãi'}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            promo.status === 'active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {promo.status === 'active' ? 'Đang kích hoạt' : 'Sắp diễn ra'}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleProductPromotionStatus(promo.id);
                          }}
                          className="text-[11px] font-semibold text-stone-500 hover:text-stone-800 underline"
                        >
                          {promo.status === 'active' ? 'Tạm dừng' : 'Bật lại'}
                        </button>
                      </div>
                    </div>

                    <h4 className="text-base font-extrabold text-stone-900 leading-snug">
                      {promo.name}
                    </h4>
                    <p className="text-xs text-stone-500 mt-1 line-clamp-2">{promo.description}</p>

                    {/* From Date to Date Information */}
                    <div className="mt-4 p-3 bg-stone-50 rounded-2xl border border-stone-100 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-stone-500 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-orange-600" />
                          <strong>Thời gian áp dụng (From - To Date):</strong>
                        </span>
                        <span className="font-extrabold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-lg border border-orange-200">
                          {promo.startDate} ➔ {promo.endDate}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-stone-600">
                        <span>Mức chiết khấu trực tiếp:</span>
                        <span className="font-bold text-stone-900">
                          Giảm {promo.discountValue}% trên mỗi món
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-stone-600">
                        <span>Số sản phẩm tham gia:</span>
                        <span className="font-bold text-orange-700 bg-stone-200 px-2 py-0.2 rounded-md">
                          {promo.appliedProductIds?.length || 0} món
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                      <span className="text-stone-400">
                        {isSelected ? (
                          <span className="text-orange-600 font-bold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Đang xem sản phẩm bên dưới
                          </span>
                        ) : (
                          'Bấm để xem & thêm/bớt món'
                        )}
                      </span>

                      {!isNoel && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm('Bạn có chắc muốn xóa chương trình khuyến mãi này?')) {
                              deleteProductPromotion(promo.id);
                            }
                          }}
                          className="text-stone-400 hover:text-red-600 p-1 rounded"
                          title="Xóa chương trình"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SUB SECTION: Chi tiết sản phẩm áp dụng trong CTKM được chọn */}
          {currentPromo && (
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                <div>
                  <h3 className="text-sm font-black text-stone-900">
                    Sản Phẩm Áp Dụng: {currentPromo.name}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    Thời gian áp dụng: <strong>{currentPromo.startDate}</strong> đến{' '}
                    <strong>{currentPromo.endDate}</strong> • Giảm <strong>{currentPromo.discountValue}%</strong> giá niêm yết
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsAddProductToPromoModalOpen(true)}
                    className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm / Bớt Món Tham Gia</span>
                  </button>
                </div>
              </div>

              {/* Table of Applied Products */}
              {promoProducts.length === 0 ? (
                <div className="py-8 text-center text-xs text-stone-400">
                  Chưa có sản phẩm nào được gán vào chương trình này. Bấm "Thêm / Bớt Món Tham Gia" ở trên.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-stone-200 text-stone-400 uppercase text-[10px] font-bold">
                        <th className="pb-2.5">Món Ăn</th>
                        <th className="pb-2.5">Danh Mục</th>
                        <th className="pb-2.5">Giá Gốc</th>
                        <th className="pb-2.5 text-center">Ưu Đãi</th>
                        <th className="pb-2.5">Giá Khuyến Mãi Noel</th>
                        <th className="pb-2.5 text-right">Thao Tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 font-medium text-stone-700">
                      {promoProducts.map((p) => {
                        const discount = Math.round(
                          (p.price * (currentPromo.discountValue || 20)) / 100
                        );
                        const discountedPrice = Math.max(0, p.price - discount);

                        return (
                          <tr key={p.id} className="hover:bg-stone-50/70 transition">
                            <td className="py-3 flex items-center gap-3">
                              <img
                                src={p.image}
                                alt={p.name}
                                className="w-10 h-10 rounded-xl object-cover border border-stone-200 shadow-2xs shrink-0"
                                onError={(e) => {
                                  e.target.src = 'https://placehold.co/100x100?text=Food';
                                }}
                              />
                              <div>
                                <span className="font-extrabold text-stone-900 block">{p.name}</span>
                                <span className="text-[10px] text-stone-400 font-mono">Mã: {p.id}</span>
                              </div>
                            </td>
                            <td className="py-3 text-stone-600 font-medium">{p.categoryName}</td>
                            <td className="py-3 text-stone-500 line-through">
                              {p.price.toLocaleString('vi-VN')}đ
                            </td>
                            <td className="py-3 text-center">
                              <span className="px-2 py-0.5 bg-red-100 text-red-700 font-black rounded-md text-[11px]">
                                -{currentPromo.discountValue}%
                              </span>
                            </td>
                            <td className="py-3">
                              <span className="font-black text-orange-600 text-sm">
                                {discountedPrice.toLocaleString('vi-VN')}đ
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                onClick={() => toggleProductInPromotion(currentPromo.id, p.id)}
                                className="px-2.5 py-1 text-red-600 hover:bg-red-50 rounded-lg text-xs font-semibold transition"
                                title="Gỡ khỏi chương trình khuyến mãi"
                              >
                                Gỡ món
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* TAB 2: CHIẾT KHẤU THEO MỨC HÓA ĐƠN (200K, 500K, 1TR)         */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'invoice' && (
        <div className="space-y-6">
          {/* MAIN SECTION: 3 Thẻ lớn hiển thị 3 Mức hóa đơn bậc thang */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-black text-stone-900 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                QUY TẮC CHIẾT KHẤU THEO 3 MỨC HÓA ĐƠN (200K - 500K - 1 TRIỆU)
              </h3>
              <p className="text-xs text-stone-500">
                Tự động áp dụng chiết khấu khi tổng giá trị đơn hàng của khách đạt các ngưỡng quy định.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {invoiceTiers.map((tier) => {
                const isLevel1 = tier.level === 1;
                const isLevel2 = tier.level === 2;
                const isLevel3 = tier.level === 3;

                const borderColor = isLevel1
                  ? 'border-emerald-300'
                  : isLevel2
                  ? 'border-blue-400'
                  : 'border-purple-400';

                const headerBg = isLevel1
                  ? 'bg-emerald-600 text-white'
                  : isLevel2
                  ? 'bg-blue-600 text-white'
                  : 'bg-purple-600 text-white';

                return (
                  <div
                    key={tier.id}
                    className={`bg-white rounded-3xl border ${borderColor} shadow-sm overflow-hidden flex flex-col justify-between relative hover:shadow-md transition`}
                  >
                    <div>
                      {/* Tier Card Header */}
                      <div className={`p-4 ${headerBg} flex items-center justify-between`}>
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider opacity-85 block">
                            BẬC {tier.level}
                          </span>
                          <h4 className="text-base font-black">{tier.title}</h4>
                        </div>
                        <span className="text-xs font-black bg-white/20 backdrop-blur-xs px-2.5 py-1 rounded-xl">
                          {tier.badge}
                        </span>
                      </div>

                      {/* Tier Card Body */}
                      <div className="p-5 space-y-3.5 text-xs text-stone-600">
                        {/* Discount Value Display */}
                        <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100 flex items-center justify-between">
                          <span className="font-bold text-stone-500">Mức giảm trực tiếp:</span>
                          <span className="text-base font-black text-stone-900">
                            -{tier.discountValue.toLocaleString('vi-VN')}đ
                          </span>
                        </div>

                        {/* Gift / Quà tặng */}
                        <div className="p-3 bg-amber-50/80 rounded-2xl border border-amber-200 text-amber-900 space-y-1">
                          <span className="font-extrabold flex items-center gap-1.5 text-[11px]">
                            <Gift className="w-3.5 h-3.5 text-amber-600" /> Quà tặng kèm:
                          </span>
                          <p className="text-xs font-semibold">{tier.gift}</p>
                        </div>

                        {/* Conditions */}
                        <div className="space-y-1.5 pt-1 text-[11px] text-stone-500">
                          <p className="flex justify-between">
                            <span>Ngưỡng tối thiểu:</span>
                            <strong className="text-stone-800">
                              {tier.minOrder.toLocaleString('vi-VN')}đ
                            </strong>
                          </p>
                          <p className="flex justify-between">
                            <span>Số đơn đã hưởng:</span>
                            <strong className="text-stone-800">{tier.appliedCount} đơn</strong>
                          </p>
                          <p className="flex justify-between">
                            <span>Tổng chiết khấu quán đã giảm:</span>
                            <strong className="text-stone-800">
                              {tier.totalDiscountGiven?.toLocaleString('vi-VN')}đ
                            </strong>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleInvoiceTier(tier.id)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                            tier.active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-stone-200 text-stone-600'
                          }`}
                        >
                          {tier.active ? 'Đang kích hoạt' : 'Tạm ngưng'}
                        </button>
                      </div>

                      <button
                        onClick={() => setEditingTier(tier)}
                        className="p-1.5 text-stone-500 hover:text-blue-600 hover:bg-stone-100 rounded-lg transition"
                        title="Chỉnh sửa mức này"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mô phỏng tính chiết khấu hóa đơn */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h4 className="text-sm font-black text-stone-900">
                  Mô Phỏng Chiết Khấu Hóa Đơn
                </h4>
              </div>
              <span className="text-xs text-stone-500">Giúp kiểm tra logic tính toán trước khi áp dụng thực tế</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div className="space-y-3">
                <label className="font-bold text-stone-700 block">
                  Nhập giá trị giỏ hàng giả lập (VNĐ):
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="50000"
                    min="0"
                    value={simCartAmount}
                    onChange={(e) => setSimCartAmount(Number(e.target.value) || 0)}
                    className="flex-1 p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-black text-sm text-stone-900 outline-none focus:border-blue-500"
                  />
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => setSimCartAmount(250000)}
                      className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 rounded-lg font-bold text-stone-700"
                    >
                      250K
                    </button>
                    <button
                      onClick={() => setSimCartAmount(600000)}
                      className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 rounded-lg font-bold text-stone-700"
                    >
                      600K
                    </button>
                    <button
                      onClick={() => setSimCartAmount(1200000)}
                      className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 rounded-lg font-bold text-stone-700"
                    >
                      1.2 Tr
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-stone-400">
                  Thử các mốc &gt;200k, &gt;500k, &gt;1tr để xem kết quả hệ thống kích hoạt tự động.
                </p>
              </div>

              {/* Simulation Result Box */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                <span className="font-extrabold text-stone-800 block text-[11px] uppercase tracking-wider">
                  Kết Quả Tính Chiết Khấu:
                </span>

                {simResult.bestTier ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-emerald-700 font-extrabold text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Đạt điều kiện: {simResult.bestTier.title}</span>
                    </div>
                    <p className="text-xs text-stone-600">
                      Khách hàng được giảm trực tiếp:{' '}
                      <strong className="text-emerald-700 font-bold text-sm">
                        -{simResult.bestTier.discountValue.toLocaleString('vi-VN')}đ
                      </strong>
                    </p>
                    <p className="text-xs text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-200">
                      🎁 <strong>Quà tặng đính kèm:</strong> {simResult.bestTier.gift}
                    </p>
                    <p className="text-xs font-black text-stone-900 pt-1">
                      Số tiền thực thu:{' '}
                      {(simCartAmount - simResult.bestTier.discountValue).toLocaleString('vi-VN')}đ
                    </p>
                  </div>
                ) : (
                  <div className="text-stone-500 py-2">
                    <p className="text-amber-700 font-semibold">
                      Chưa đạt mốc giảm giá nào (Mức tối thiểu là 200.000đ).
                    </p>
                    <p className="text-[11px] text-stone-400 mt-1">
                      Cần mua thêm: {(200000 - simCartAmount).toLocaleString('vi-VN')}đ để được giảm 20.000đ.
                    </p>
                  </div>
                )}

                {simResult.nextTier && (
                  <div className="pt-2 border-t border-stone-200 text-[11px] text-blue-700">
                    💡 Gợi ý bán thêm (Upsell): Mua thêm{' '}
                    <strong>
                      {(simResult.nextTier.minOrder - simCartAmount).toLocaleString('vi-VN')}đ
                    </strong>{' '}
                    để nâng cấp lên {simResult.nextTier.title} (Giảm{' '}
                    {simResult.nextTier.discountValue.toLocaleString('vi-VN')}đ)!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* TAB 3: VOUCHER XÀI 1 LẦN (100 VOUCHER / 30 NGÀY)             */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'single_use' && currentCampaign && (
        <div className="space-y-6">
          {/* MAIN SECTION: Tổng quan chiến dịch phát hành 100 voucher xài 1 lần */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-stone-500 bg-stone-100 px-2.5 py-0.5 rounded-lg border border-stone-200">
                    Mã tiền tố: {currentCampaign.prefix}
                  </span>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                    Đang hoạt động
                  </span>
                </div>
                <h3 className="text-lg font-black text-stone-900 mt-1">
                  {currentCampaign.title}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">{currentCampaign.description}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportVouchers}
                  className="px-3.5 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl transition border border-purple-200 flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Tải Về 100 Mã (.TXT)</span>
                </button>
              </div>
            </div>

            {/* Progress & Rule Bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-purple-50/70 rounded-2xl border border-purple-200 space-y-2">
                <span className="text-[11px] font-extrabold text-purple-900 uppercase tracking-wider block">
                  Tiến Độ Sử Dụng (Xài 1 Lần)
                </span>
                <div className="flex items-end justify-between">
                  <span className="text-2xl font-black text-purple-900">
                    {currentCampaign.vouchers?.filter((v) => v.isUsed).length || 38}
                    <span className="text-xs text-purple-700 font-bold"> / {currentCampaign.totalCount} mã</span>
                  </span>
                  <span className="text-xs font-extrabold text-purple-700">
                    {Math.round(
                      ((currentCampaign.vouchers?.filter((v) => v.isUsed).length || 38) /
                        currentCampaign.totalCount) *
                        100
                    )}
                    %
                  </span>
                </div>
                {/* Progress bar */}
                <div className="w-full h-2.5 bg-purple-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-600 rounded-full transition-all"
                    style={{
                      width: `${
                        ((currentCampaign.vouchers?.filter((v) => v.isUsed).length || 38) /
                          currentCampaign.totalCount) *
                        100
                      }%`,
                    }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-purple-700 font-semibold pt-0.5">
                  <span>Đã sử dụng: {currentCampaign.vouchers?.filter((v) => v.isUsed).length || 38}</span>
                  <span className="text-emerald-700 font-bold">
                    Còn hiệu lực: {currentCampaign.vouchers?.filter((v) => !v.isUsed).length || 62}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-1.5 text-xs">
                <span className="text-[11px] font-extrabold text-stone-500 uppercase tracking-wider block">
                  Thời Hạn & Giá Trị
                </span>
                <p className="flex justify-between text-stone-700">
                  <span>Thời hạn hiệu lực:</span>
                  <strong className="text-stone-900">{currentCampaign.validDays} ngày</strong>
                </p>
                <p className="flex justify-between text-stone-700">
                  <span>Ngày bắt đầu:</span>
                  <span className="font-mono">{currentCampaign.startDate}</span>
                </p>
                <p className="flex justify-between text-stone-700">
                  <span>Ngày hết hạn:</span>
                  <span className="font-mono font-bold text-red-600">{currentCampaign.expiryDate}</span>
                </p>
              </div>

              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-1.5 text-xs">
                <span className="text-[11px] font-extrabold text-stone-500 uppercase tracking-wider block">
                  Quy Tắc & Điều Kiện
                </span>
                <p className="flex justify-between text-stone-700">
                  <span>Mức giảm chiết khấu:</span>
                  <strong className="text-purple-700 font-black">
                    -{currentCampaign.discountValue.toLocaleString('vi-VN')}đ
                  </strong>
                </p>
                <p className="flex justify-between text-stone-700">
                  <span>Đơn tối thiểu:</span>
                  <strong className="text-stone-900">
                    {currentCampaign.minOrder.toLocaleString('vi-VN')}đ
                  </strong>
                </p>
                <p className="flex justify-between text-stone-700">
                  <span>Số lần sử dụng:</span>
                  <span className="px-2 py-0.2 bg-purple-100 text-purple-800 font-black rounded text-[10px]">
                    XÀI 1 LẦN DUY NHẤT
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* SUB SECTION: Bảng chi tiết 100 mã voucher của chiến dịch */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
              <div>
                <h4 className="text-sm font-black text-stone-900">
                  Danh Sách Mã Voucher ({currentCampaign.totalCount} Mã)
                </h4>
                <p className="text-xs text-stone-500 mt-0.5">
                  Kiểm tra trạng thái phát hành và lịch sử sử dụng từng mã
                </p>
              </div>

              {/* Sub-Filters: All / Unused / Used */}
              <div className="flex items-center gap-2">
                <div className="flex bg-stone-100 p-1 rounded-xl text-xs font-bold">
                  <button
                    onClick={() => setVoucherFilter('all')}
                    className={`px-3 py-1 rounded-lg transition ${
                      voucherFilter === 'all' ? 'bg-white shadow-2xs text-stone-900' : 'text-stone-500'
                    }`}
                  >
                    Tất cả ({currentCampaign.vouchers?.length || 100})
                  </button>
                  <button
                    onClick={() => setVoucherFilter('unused')}
                    className={`px-3 py-1 rounded-lg transition ${
                      voucherFilter === 'unused'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'text-stone-500'
                    }`}
                  >
                    Chưa dùng ({currentCampaign.vouchers?.filter((v) => !v.isUsed).length || 62})
                  </button>
                  <button
                    onClick={() => setVoucherFilter('used')}
                    className={`px-3 py-1 rounded-lg transition ${
                      voucherFilter === 'used'
                        ? 'bg-stone-700 text-white shadow-2xs'
                        : 'text-stone-500'
                    }`}
                  >
                    Đã dùng ({currentCampaign.vouchers?.filter((v) => v.isUsed).length || 38})
                  </button>
                </div>
              </div>
            </div>

            {/* Search Box */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
                <input
                  type="text"
                  value={voucherSearch}
                  onChange={(e) => setVoucherSearch(e.target.value)}
                  placeholder="Tìm theo mã code (VD: NOEL1X-001) hoặc tên người dùng..."
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs outline-none focus:border-purple-500"
                />
              </div>
              {voucherSearch && (
                <button
                  onClick={() => setVoucherSearch('')}
                  className="p-2 text-stone-400 hover:text-stone-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Table of 100 Vouchers */}
            <div className="overflow-x-auto max-h-[480px] overflow-y-auto border border-stone-100 rounded-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-stone-50 sticky top-0 z-10">
                  <tr className="border-b border-stone-200 text-stone-400 uppercase text-[10px] font-bold">
                    <th className="p-3">STT</th>
                    <th className="p-3">Mã Code (Copy)</th>
                    <th className="p-3">Mức Giảm</th>
                    <th className="p-3">Đơn Tối Thiểu</th>
                    <th className="p-3 text-center">Trạng Thái</th>
                    <th className="p-3">Người Dùng / Đơn Hàng Áp Dụng</th>
                    <th className="p-3">Hạn Dùng</th>
                    <th className="p-3 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium text-stone-700">
                  {filteredSingleVouchers.map((v, idx) => {
                    const isCopied = copiedCode === v.code;

                    return (
                      <tr
                        key={v.id || v.code}
                        className={`hover:bg-stone-50 transition ${
                          v.isUsed ? 'bg-stone-50/50 text-stone-400' : ''
                        }`}
                      >
                        <td className="p-3 text-stone-400 font-mono text-[11px]">{idx + 1}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-black font-mono tracking-wider px-2 py-0.5 rounded-lg border ${
                                v.isUsed
                                  ? 'bg-stone-100 text-stone-500 border-stone-200 line-through'
                                  : 'bg-purple-50 text-purple-700 border-purple-200'
                              }`}
                            >
                              {v.code}
                            </span>
                            <button
                              onClick={() => handleCopy(v.code, 'mã voucher')}
                              className="p-1 text-stone-400 hover:text-purple-600 rounded transition"
                              title="Sao chép mã"
                            >
                              {isCopied ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="p-3 font-bold text-stone-900">
                          {v.discountValue.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="p-3 text-stone-600">
                          {v.minOrder.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="p-3 text-center">
                          {v.isUsed ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-stone-200 text-stone-700 rounded-full text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3 text-stone-500" />
                              Đã sử dụng (Khóa)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold">
                              <Sparkles className="w-3 h-3 text-emerald-600" />
                              Chưa sử dụng (Sẵn sàng)
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          {v.isUsed ? (
                            <div className="text-[11px]">
                              <p className="font-bold text-stone-700">{v.usedBy || 'Khách vãng lai'}</p>
                              <p className="text-[10px] text-stone-400">
                                {v.usedAt} • Mã đơn: <strong>{v.orderId}</strong>
                              </p>
                            </div>
                          ) : (
                            <span className="text-[11px] text-stone-400 italic">Chưa ai dùng</span>
                          )}
                        </td>
                        <td className="p-3 font-mono text-[11px] text-stone-500">
                          {v.expiresAt}
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => toggleSingleUseVoucher(currentCampaign.id, v.code)}
                            className="text-[11px] font-semibold text-stone-500 hover:text-purple-700 underline"
                            title="Đổi trạng thái dùng thử nghiệm"
                          >
                            {v.isUsed ? 'Mở lại mã' : 'Đánh dấu đã dùng'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs text-stone-500 pt-1">
              <span>
                Hiển thị <strong>{filteredSingleVouchers.length}</strong> /{' '}
                {currentCampaign.totalCount} mã voucher
              </span>
              <span className="text-[11px] italic">
                * Mã sau khi được khách hàng áp dụng và đặt hàng thành công sẽ tự động chuyển sang "Đã sử dụng".
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* TAB 4: MÃ GIẢM GIÁ ĐẠI TRÀ (GENERAL VOUCHERS)                */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'general' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-stone-900 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                DANH SÁCH MÃ GIẢM GIÁ ĐẠI TRÀ (ÁP DỤNG NHIỀU LẦN)
              </h3>
              <p className="text-xs text-stone-500">
                Các mã voucher công khai dùng chung cho toàn bộ khách hàng trên hệ thống ĂnVặtPro.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {vouchers.map((v) => (
              <div
                key={v.code}
                className="p-5 bg-white rounded-3xl border border-stone-200 shadow-xs space-y-3 relative overflow-hidden group hover:border-emerald-300 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-black text-xs uppercase tracking-wider">
                    <Ticket className="w-3.5 h-3.5" />
                    <span>{v.code}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(v.code, 'mã voucher')}
                    className="p-1 text-stone-400 hover:text-stone-700"
                    title="Sao chép mã"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <h4 className="font-extrabold text-stone-900 text-sm">{v.name}</h4>
                  <p className="text-xs text-stone-500 mt-0.5">{v.description}</p>
                </div>

                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                  <span>
                    Đơn tối thiểu: <strong>{v.minOrder?.toLocaleString('vi-VN')}đ</strong>
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Calendar className="w-3 h-3" /> {v.expiry}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODALS                                                       */}
      {/* ============================================================ */}

      {/* Modal 1: Tạo CTKM Theo SP Mới */}
      {isAddPromoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative text-xs">
            <button
              onClick={() => setIsAddPromoModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-stone-100 flex items-center justify-center text-stone-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
                <Tag className="w-4 h-4" />
              </div>
              <h3 className="text-base font-black text-stone-900">
                Tạo Chương Trình Khuyến Mãi Theo SP
              </h3>
            </div>

            <form onSubmit={handleCreateProductPromo} className="space-y-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Tên chương trình khuyến mãi *
                </label>
                <input
                  type="text"
                  required
                  value={newPromoName}
                  onChange={(e) => setNewPromoName(e.target.value)}
                  placeholder="VD: Chương trình khuyến mãi Noel (Giáng sinh rộn ràng)..."
                  className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none focus:border-orange-500 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Ngày bắt đầu (From Date) *
                  </label>
                  <input
                    type="date"
                    required
                    value={newPromoStartDate}
                    onChange={(e) => setNewPromoStartDate(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Ngày kết thúc (To Date) *
                  </label>
                  <input
                    type="date"
                    required
                    value={newPromoEndDate}
                    onChange={(e) => setNewPromoEndDate(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Mức giảm trên mỗi món (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    required
                    value={newPromoDiscount}
                    onChange={(e) => setNewPromoDiscount(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Loại chiết khấu</label>
                  <input
                    type="text"
                    disabled
                    value="Giảm % trên từng sản phẩm"
                    className="w-full p-2.5 bg-stone-100 rounded-xl border border-stone-200 text-stone-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Mô tả chiến dịch</label>
                <textarea
                  rows="2"
                  value={newPromoDesc}
                  onChange={(e) => setNewPromoDesc(e.target.value)}
                  placeholder="Áp dụng cho các món ăn vặt và combo liên hoan..."
                  className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none"
                ></textarea>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Chọn sản phẩm áp dụng ban đầu ({newPromoSelectedProds.length} món đã chọn):
                </label>
                <div className="max-h-36 overflow-y-auto space-y-1 p-2 bg-stone-50 rounded-xl border border-stone-200">
                  {products.map((p) => {
                    const isChecked = newPromoSelectedProds.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className="flex items-center gap-2 p-1.5 hover:bg-stone-100 rounded-lg cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            setNewPromoSelectedProds((prev) =>
                              isChecked ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                            );
                          }}
                          className="rounded text-orange-600 focus:ring-0"
                        />
                        <span className="font-semibold text-stone-800">{p.name}</span>
                        <span className="text-stone-400 font-mono text-[10px]">
                          ({p.price.toLocaleString('vi-VN')}đ)
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddPromoModalOpen(false)}
                  className="flex-1 py-2 border border-stone-200 text-stone-600 rounded-xl font-bold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-sm"
                >
                  Tạo Chương Trình
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Thêm / Bớt Món Tham Gia vào CTKM đang chọn */}
      {isAddProductToPromoModalOpen && currentPromo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative text-xs">
            <button
              onClick={() => setIsAddProductToPromoModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-stone-100 flex items-center justify-center text-stone-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-base font-black text-stone-900">
                Thêm / Bớt Món Cho: {currentPromo.name}
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Đánh dấu các món trong thực đơn để gán vào chương trình khuyến mãi này.
              </p>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
              <input
                type="text"
                value={promoSearchProduct}
                onChange={(e) => setPromoSearchProduct(e.target.value)}
                placeholder="Tìm món ăn trong thực đơn..."
                className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs outline-none"
              />
            </div>

            {/* List */}
            <div className="max-h-72 overflow-y-auto space-y-1.5 p-2 bg-stone-50 rounded-2xl border border-stone-200">
              {products
                .filter((p) =>
                  p.name.toLowerCase().includes(promoSearchProduct.toLowerCase().trim())
                )
                .map((p) => {
                  const isChecked = currentPromo.appliedProductIds?.includes(p.id);

                  return (
                    <div
                      key={p.id}
                      onClick={() => toggleProductInPromotion(currentPromo.id, p.id)}
                      className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition ${
                        isChecked
                          ? 'bg-orange-50 border border-orange-200 text-orange-950'
                          : 'hover:bg-stone-100 text-stone-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          readOnly
                          className="rounded text-orange-600 focus:ring-0"
                        />
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-8 h-8 rounded-lg object-cover"
                          onError={(e) => {
                            e.target.src = 'https://placehold.co/80x80?text=Food';
                          }}
                        />
                        <div>
                          <span className="font-extrabold block text-xs">{p.name}</span>
                          <span className="text-[10px] text-stone-400">
                            {p.categoryName} • {p.price.toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                      </div>

                      {isChecked && (
                        <span className="text-[10px] font-bold text-orange-600 bg-white px-2 py-0.5 rounded-md border border-orange-200">
                          Đã chọn
                        </span>
                      )}
                    </div>
                  );
                })}
            </div>

            <button
              onClick={() => setIsAddProductToPromoModalOpen(false)}
              className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-xs transition"
            >
              Hoàn Tất & Lưu Danh Sách
            </button>
          </div>
        </div>
      )}

      {/* Modal 3: Chỉnh sửa Mức Hóa Đơn */}
      {editingTier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative text-xs">
            <button
              onClick={() => setEditingTier(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-stone-100 flex items-center justify-center text-stone-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
                <Receipt className="w-4 h-4" />
              </div>
              <h3 className="text-base font-black text-stone-900">
                Cấu Hình {editingTier.title}
              </h3>
            </div>

            <form onSubmit={handleSaveTier} className="space-y-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Tên mức hiển thị</label>
                <input
                  type="text"
                  required
                  value={editingTier.title}
                  onChange={(e) => setEditingTier({ ...editingTier, title: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 font-bold outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Ngưỡng đơn tối thiểu (VNĐ)
                  </label>
                  <input
                    type="number"
                    step="10000"
                    required
                    value={editingTier.minOrder}
                    onChange={(e) =>
                      setEditingTier({ ...editingTier, minOrder: Number(e.target.value) })
                    }
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Mức giảm trực tiếp (VNĐ)
                  </label>
                  <input
                    type="number"
                    step="5000"
                    required
                    value={editingTier.discountValue}
                    onChange={(e) =>
                      setEditingTier({ ...editingTier, discountValue: Number(e.target.value) })
                    }
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none font-bold text-blue-700"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Quà tặng đính kèm</label>
                <input
                  type="text"
                  value={editingTier.gift}
                  onChange={(e) => setEditingTier({ ...editingTier, gift: e.target.value })}
                  placeholder="Tặng 1 Bánh Tráng mini, Freeship..."
                  className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Mô tả chi tiết</label>
                <textarea
                  rows="2"
                  value={editingTier.description}
                  onChange={(e) =>
                    setEditingTier({ ...editingTier, description: e.target.value })
                  }
                  className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none"
                ></textarea>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTier(null)}
                  className="flex-1 py-2 border border-stone-200 text-stone-600 rounded-xl font-bold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-sm"
                >
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: Phát Hành Đợt 100 Voucher Dùng 1 Lần Mới */}
      {isAddCampaignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative text-xs">
            <button
              onClick={() => setIsAddCampaignModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-stone-100 flex items-center justify-center text-stone-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="p-2 bg-purple-100 text-purple-600 rounded-xl">
                <Ticket className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-black text-stone-900">
                  Phát Hành Đợt Voucher Xài 1 Lần
                </h3>
                <p className="text-[11px] text-stone-500">
                  Hệ thống sẽ tự động sinh danh sách mã duy nhất (VD: 100 mã trong 30 ngày).
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Tên đợt phát hành *</label>
                <input
                  type="text"
                  required
                  value={newCampaignTitle}
                  onChange={(e) => setNewCampaignTitle(e.target.value)}
                  placeholder="VD: Đợt 100 Voucher Giáng Sinh Dùng 1 Lần"
                  className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 font-bold outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Tiền tố mã code (Prefix) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCampaignPrefix}
                    onChange={(e) => setNewCampaignPrefix(e.target.value.toUpperCase())}
                    placeholder="VD: NOEL1X, TET2027"
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 font-mono font-black uppercase outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Số lượng voucher sinh *
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="500"
                    required
                    value={newCampaignCount}
                    onChange={(e) => setNewCampaignCount(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 font-black outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Thời hạn hiệu lực (ngày) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    required
                    value={newCampaignDays}
                    onChange={(e) => setNewCampaignDays(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Mức giảm (VNĐ) *
                  </label>
                  <input
                    type="number"
                    step="5000"
                    required
                    value={newCampaignDiscount}
                    onChange={(e) => setNewCampaignDiscount(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 font-black text-purple-700 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Đơn tối thiểu *
                  </label>
                  <input
                    type="number"
                    step="10000"
                    required
                    value={newCampaignMinOrder}
                    onChange={(e) => setNewCampaignMinOrder(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Ghi chú chiến dịch</label>
                <textarea
                  rows="2"
                  value={newCampaignDesc}
                  onChange={(e) => setNewCampaignDesc(e.target.value)}
                  placeholder="Mỗi mã chỉ áp dụng 1 lần duy nhất cho 1 khách hàng..."
                  className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none"
                ></textarea>
              </div>

              <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 text-purple-900 text-[11px]">
                ⚡ <strong>Tự động sinh:</strong> Sẽ tạo ra{' '}
                <strong>{newCampaignCount} mã</strong> dạng{' '}
                <code>{newCampaignPrefix}-001</code> đến <code>{newCampaignPrefix}-{String(newCampaignCount).padStart(3, '0')}</code>, thời hạn{' '}
                <strong>{newCampaignDays} ngày</strong> và mỗi mã chỉ xài đúng 1 lần.
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddCampaignModalOpen(false)}
                  className="flex-1 py-2 border border-stone-200 text-stone-600 rounded-xl font-bold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold shadow-sm"
                >
                  Sinh {newCampaignCount} Voucher Ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 5: Tạo Voucher Đại Trà Mới */}
      {isGeneralModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative text-xs">
            <button
              onClick={() => setIsGeneralModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-stone-100 flex items-center justify-center text-stone-400"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-black text-stone-900">
              Phát Hành Mã Giảm Giá Đại Trà Mới
            </h3>

            <form onSubmit={handleCreateGeneralVoucher} className="space-y-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Mã code *</label>
                <input
                  type="text"
                  required
                  value={generalCode}
                  onChange={(e) => setGeneralCode(e.target.value)}
                  placeholder="VD: ANVAT2026, BANHTRANG30"
                  className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 uppercase font-black tracking-wider outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Tên chương trình</label>
                <input
                  type="text"
                  value={generalName}
                  onChange={(e) => setGeneralName(e.target.value)}
                  placeholder="Giảm 30K cho đơn ăn vặt đêm"
                  className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Loại giảm giá</label>
                  <select
                    value={generalType}
                    onChange={(e) => setGeneralType(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none font-medium"
                  >
                    <option value="fixed">Số tiền trực tiếp (VNĐ)</option>
                    <option value="percent">Theo phần trăm (%)</option>
                    <option value="shipping">Miễn phí giao hàng</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Giá trị giảm ({generalType === 'percent' ? '%' : 'VNĐ'})
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={generalValue}
                    onChange={(e) => setGeneralValue(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Đơn tối thiểu</label>
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    value={generalMinOrder}
                    onChange={(e) => setGeneralMinOrder(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Ngày hết hạn</label>
                  <input
                    type="date"
                    value={generalExpiry}
                    onChange={(e) => setGeneralExpiry(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsGeneralModalOpen(false)}
                  className="flex-1 py-2 border border-stone-200 text-stone-600 rounded-xl font-bold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm"
                >
                  Phát Hành Ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
