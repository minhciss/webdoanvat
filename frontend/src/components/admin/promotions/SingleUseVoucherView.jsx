import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Ticket,
  Plus,
  Download,
  Search,
  X,
  Copy,
  Check,
  CheckCircle2,
  Sparkles,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { formatVNDate } from '../../../utils/promotions';
import { formatDiscountPill } from './promoHelpers';

const VOUCHER_PAGE_SIZE = 20;

export default function SingleUseVoucherView({
  promotions,
  singleUseCampaigns,
  selectedPromoId,
  onSelectPromo,
  onBackOverview,
  onCreateCampaign,
  onToggleCampaignStatus,
  onDeleteCampaign,
  onAddSingleVoucher,
  onDeleteSingleVoucher,
  onToggleSingleVoucher,
  onCopyCode,
  copiedCode,
  showToast,
}) {
  const activePromo = useMemo(
    () => promotions.find((p) => p.id === selectedPromoId) || promotions[0] || null,
    [promotions, selectedPromoId]
  );

  const promoCampaigns = useMemo(() => {
    if (!activePromo) return singleUseCampaigns || [];
    const matched = (singleUseCampaigns || []).filter((c) => c.promoId === activePromo.id);
    return matched;
  }, [singleUseCampaigns, activePromo]);

  const [selectedCampaignId, setSelectedCampaignId] = useState(null);
  const [voucherFilter, setVoucherFilter] = useState('all'); // 'all' | 'unused' | 'used'
  const [voucherSearch, setVoucherSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [isSingleCodeModalOpen, setIsSingleCodeModalOpen] = useState(false);

  // Form batch generation
  const [batchTitle, setBatchTitle] = useState('');
  const [batchPrefix, setBatchPrefix] = useState('V1X');
  const [batchCount, setBatchCount] = useState(20);
  const [batchDays, setBatchDays] = useState(30);
  const [batchDiscountType, setBatchDiscountType] = useState('fixed');
  const [batchDiscountValue, setBatchDiscountValue] = useState(30000);
  const [batchMaxDiscount, setBatchMaxDiscount] = useState(50000);
  const [batchMinOrder, setBatchMinOrder] = useState(100000);

  // Form 1 custom single code
  const [customCode, setCustomCode] = useState('');
  const [customDiscountType, setCustomDiscountType] = useState('percent');
  const [customDiscountValue, setCustomDiscountValue] = useState(10);
  const [customMaxDiscount, setCustomMaxDiscount] = useState(50000);
  const [customMinOrder, setCustomMinOrder] = useState(100000);
  const [customExpiry, setCustomExpiry] = useState('2026-12-31');

  const currentCampaign = useMemo(() => {
    return (
      promoCampaigns.find((c) => c.id === selectedCampaignId) || promoCampaigns[0] || null
    );
  }, [promoCampaigns, selectedCampaignId]);

  const allVouchers = useMemo(() => currentCampaign?.vouchers || [], [currentCampaign]);
  const usedCount = allVouchers.filter((v) => v.isUsed).length;
  const unusedCount = allVouchers.length - usedCount;
  const usedPct = allVouchers.length > 0 ? Math.round((usedCount / allVouchers.length) * 100) : 0;

  const filteredVouchers = useMemo(() => {
    let list = allVouchers;
    if (voucherFilter === 'unused') list = list.filter((v) => !v.isUsed);
    if (voucherFilter === 'used') list = list.filter((v) => v.isUsed);

    const q = voucherSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (v) =>
          v.code?.toLowerCase().includes(q) ||
          v.usedBy?.toLowerCase().includes(q) ||
          v.orderId?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allVouchers, voucherFilter, voucherSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredVouchers.length / VOUCHER_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedVouchers = filteredVouchers.slice(
    (safePage - 1) * VOUCHER_PAGE_SIZE,
    safePage * VOUCHER_PAGE_SIZE
  );

  const handleExportVouchers = () => {
    if (!currentCampaign) return;
    const content = [
      `DANH SÁCH ${allVouchers.length} VOUCHER XÀI 1 LẦN`,
      `Chương trình: ${activePromo?.name || ''} (${activePromo?.code || ''})`,
      `Đợt phát hành: ${currentCampaign.title}`,
      `Thời hạn: ${currentCampaign.startDate} -> ${currentCampaign.expiryDate}`,
      `Quy tắc: Mỗi mã chỉ xài đúng 1 lần duy nhất`,
      `------------------------------------------------------------`,
      ...allVouchers.map(
        (v, idx) =>
          `${String(idx + 1).padStart(3, '0')}. Mã: ${v.code} | Giảm: ${formatDiscountPill(
            v.discountType,
            v.discountValue
          )} | ${
            v.isUsed ? `ĐÃ DÙNG (${v.usedBy} - ${v.usedAt} - ${v.orderId})` : 'CÒN 1 LƯỢT (CHƯA DÙNG)'
          }`
      ),
    ].join('\r\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Voucher_1Lan_${currentCampaign.prefix}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất file ${allVouchers.length} voucher dùng 1 lần!`);
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    const created = await onCreateCampaign({
      promoId: activePromo?.id || null,
      title:
        batchTitle.trim() ||
        `Đợt ${batchCount} Voucher 1 Lần (${activePromo?.code || 'CTKM'})`,
      prefix: batchPrefix.trim().toUpperCase(),
      totalCount: Number(batchCount) || 20,
      validDays: Number(batchDays) || 30,
      discountType: batchDiscountType,
      discountValue: Number(batchDiscountValue),
      maxDiscount: batchDiscountType === 'percent' ? Number(batchMaxDiscount) || null : null,
      minOrder: Number(batchMinOrder) || 0,
    });
    if (created?.id) setSelectedCampaignId(created.id);
    setIsBatchModalOpen(false);
    setBatchTitle('');
  };

  const handleCreateSingleCode = async (e) => {
    e.preventDefault();
    const clean = customCode.trim().toUpperCase().replace(/\s+/g, '');
    if (!clean) return;

    if (currentCampaign) {
      const added = await onAddSingleVoucher(currentCampaign.id, {
        code: clean,
        discountType: customDiscountType,
        discountValue: Number(customDiscountValue),
        maxDiscount: customDiscountType === 'percent' ? Number(customMaxDiscount) || null : null,
        minOrder: Number(customMinOrder) || 0,
        expiresAt: customExpiry,
      });
      if (added) {
        setIsSingleCodeModalOpen(false);
        setCustomCode('');
      }
    } else {
      const created = await onCreateCampaign({
        promoId: activePromo?.id || null,
        singleCode: clean,
        title: `Mã Voucher 1 Lần - ${activePromo?.code || clean}`,
        prefix: clean,
        totalCount: 1,
        expiryDate: customExpiry,
        discountType: customDiscountType,
        discountValue: Number(customDiscountValue),
        maxDiscount: customDiscountType === 'percent' ? Number(customMaxDiscount) || null : null,
        minOrder: Number(customMinOrder) || 0,
      });
      if (created?.id) {
        setSelectedCampaignId(created.id);
        setIsSingleCodeModalOpen(false);
        setCustomCode('');
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBackOverview}
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại Chương trình khuyến mãi</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                3. Voucher Xài 1 Lần
              </h2>
              <p className="text-xs text-slate-500">
                Mỗi mã voucher chỉ được áp dụng đúng 1 lần duy nhất; tự động khóa sau khi đặt đơn thành công.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activePromo?.id || ''}
            onChange={(e) => {
              onSelectPromo(e.target.value);
              setSelectedCampaignId(null);
              setCurrentPage(1);
              setVoucherSearch('');
              setVoucherFilter('all');
            }}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
          >
            {promotions.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.code || p.id}] {p.name}
              </option>
            ))}
          </select>

          {currentCampaign && (
            <button
              type="button"
              onClick={handleExportVouchers}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Xuất .TXT</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSingleCodeModalOpen(true)}
            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo 1 Mã Riêng</span>
          </button>

          <button
            type="button"
            onClick={() => setIsBatchModalOpen(true)}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Phát Hành Hàng Loạt</span>
          </button>
        </div>
      </div>

      {/* Campaign Tabs (if multiple batches in same program) */}
      {promoCampaigns.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {promoCampaigns.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedCampaignId(c.id);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                currentCampaign?.id === c.id
                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
              }`}
            >
              {c.prefix} ({c.vouchers?.length || c.totalCount} mã)
            </button>
          ))}
        </div>
      )}

      {!currentCampaign ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 text-xs text-slate-500">
          <p>Chương trình này chưa phát hành voucher xài 1 lần nào.</p>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setIsSingleCodeModalOpen(true)}
              className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl font-bold cursor-pointer"
            >
              + Tạo 1 Mã Riêng
            </button>
            <button
              type="button"
              onClick={() => setIsBatchModalOpen(true)}
              className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold cursor-pointer"
            >
              + Phát Hành Hàng Loạt (VD: 100 Mã)
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Campaign Summary Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                    Tiền tố: {currentCampaign.prefix}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      currentCampaign.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {currentCampaign.status === 'active' ? 'Đang kích hoạt' : 'Tạm ngưng / Hết hạn'}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 mt-1">
                  {currentCampaign.title}
                </h3>
                <p className="text-xs text-slate-500">{currentCampaign.description}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleCampaignStatus(currentCampaign.id)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {currentCampaign.status === 'active' ? 'Tạm dừng đợt' : 'Kích hoạt đợt'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Xóa toàn bộ đợt voucher "${currentCampaign.title}" (${allVouchers.length} mã)?`
                      )
                    ) {
                      onDeleteCampaign(currentCampaign.id);
                    }
                  }}
                  className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                  title="Xóa đợt voucher"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-2">
                <span className="text-[11px] font-extrabold text-emerald-900 uppercase tracking-wider block">
                  Tiến Độ Sử Dụng (1 Lần / Mã)
                </span>
                <div className="flex items-end justify-between">
                  <span className="text-2xl font-black text-emerald-900">
                    {usedCount}
                    <span className="text-xs text-emerald-700 font-bold">
                      {' '}
                      / {allVouchers.length} mã
                    </span>
                  </span>
                  <span className="text-xs font-extrabold text-emerald-700">{usedPct}%</span>
                </div>
                <div className="w-full h-2 bg-emerald-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all"
                    style={{ width: `${usedPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-semibold">
                  <span className="text-slate-600">Đã dùng: {usedCount}</span>
                  <span className="text-emerald-700 font-bold">Còn 1 lượt: {unusedCount}</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block">
                  Thời Hạn Hiệu Lực
                </span>
                <p className="flex justify-between text-slate-700">
                  <span>Số ngày hiệu lực:</span>
                  <strong className="text-slate-900">{currentCampaign.validDays} ngày</strong>
                </p>
                <p className="flex justify-between text-slate-700">
                  <span>Từ ngày:</span>
                  <span className="font-mono">{formatVNDate(currentCampaign.startDate)}</span>
                </p>
                <p className="flex justify-between text-slate-700">
                  <span>Hết hạn:</span>
                  <span className="font-mono font-bold text-red-600">
                    {formatVNDate(currentCampaign.expiryDate)}
                  </span>
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block">
                  Giá Trị & Quy Tắc
                </span>
                <p className="flex justify-between text-slate-700">
                  <span>Mức giảm mặc định:</span>
                  <strong className="text-emerald-700">
                    {formatDiscountPill(currentCampaign.discountType, currentCampaign.discountValue)}
                  </strong>
                </p>
                <p className="flex justify-between text-slate-700">
                  <span>Đơn tối thiểu:</span>
                  <strong className="text-slate-900">
                    {Number(currentCampaign.minOrder).toLocaleString('vi-VN')} đ
                  </strong>
                </p>
                <p className="flex justify-between text-slate-700">
                  <span>Giới hạn lượt:</span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-extrabold rounded text-[10px]">
                    XÀI ĐÚNG 1 LẦN
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Voucher Table Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={voucherSearch}
                  onChange={(e) => {
                    setVoucherSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Tìm theo mã code, tên người dùng, mã đơn..."
                  className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-emerald-500"
                />
                {voucherSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setVoucherSearch('');
                      setCurrentPage(1);
                    }}
                    className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setVoucherFilter('all');
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 rounded-lg cursor-pointer ${
                    voucherFilter === 'all' ? 'bg-white shadow-2xs text-slate-900' : 'text-slate-500'
                  }`}
                >
                  Tất cả ({allVouchers.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVoucherFilter('unused');
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 rounded-lg cursor-pointer ${
                    voucherFilter === 'unused'
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  Chưa dùng ({unusedCount})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVoucherFilter('used');
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 rounded-lg cursor-pointer ${
                    voucherFilter === 'used'
                      ? 'bg-slate-700 text-white shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  Đã dùng ({usedCount})
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                  <tr>
                    <th className="p-3">STT</th>
                    <th className="p-3">Mã Voucher</th>
                    <th className="p-3">Mức Giảm</th>
                    <th className="p-3">Đơn Tối Thiểu</th>
                    <th className="p-3 text-center">Lượt Còn Lại</th>
                    <th className="p-3">Lịch Sử Sử Dụng</th>
                    <th className="p-3">Hạn Dùng</th>
                    <th className="p-3 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedVouchers.map((v, idx) => {
                    const isCopied = copiedCode === v.code;
                    const rowNum = (safePage - 1) * VOUCHER_PAGE_SIZE + idx + 1;

                    return (
                      <tr key={v.id || v.code} className="hover:bg-slate-50/70 transition">
                        <td className="p-3 text-slate-400 font-mono text-[11px]">{rowNum}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-extrabold font-mono px-2 py-0.5 rounded-lg border ${
                                v.isUsed
                                  ? 'bg-slate-100 text-slate-500 border-slate-200 line-through'
                                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              }`}
                            >
                              {v.code}
                            </span>
                            <button
                              type="button"
                              onClick={() => onCopyCode(v.code, 'mã voucher')}
                              className="p-1 text-slate-400 hover:text-emerald-700 cursor-pointer"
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
                        <td className="p-3 font-bold text-emerald-700">
                          {formatDiscountPill(v.discountType, v.discountValue)}
                          {v.discountType === 'percent' && v.maxDiscount && (
                            <span className="block text-[10px] font-normal text-slate-400">
                              Tối đa {Number(v.maxDiscount).toLocaleString('vi-VN')} đ
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-slate-600">
                          {Number(v.minOrder).toLocaleString('vi-VN')} đ
                        </td>
                        <td className="p-3 text-center">
                          {v.isUsed ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              Còn 0 lượt (Đã dùng)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold">
                              <Sparkles className="w-3 h-3" />
                              Còn 1 lượt (Sẵn sàng)
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-[11px]">
                          {v.isUsed ? (
                            <div>
                              <p className="font-bold text-slate-700">{v.usedBy || 'Khách hàng'}</p>
                              <p className="text-[10px] text-slate-400">
                                {v.usedAt} {v.orderId ? `• Đơn: ${v.orderId}` : ''}
                              </p>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Chưa sử dụng</span>
                          )}
                        </td>
                        <td className="p-3 font-mono text-[11px] text-slate-500">
                          {formatVNDate(v.expiresAt)}
                        </td>
                        <td className="p-3 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onToggleSingleVoucher(currentCampaign.id, v.code)}
                            className="text-[11px] font-semibold text-slate-600 hover:text-emerald-700 underline cursor-pointer"
                          >
                            {v.isUsed ? 'Mở lại' : 'Khóa mã'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSingleVoucher(currentCampaign.id, v.code)}
                            className="text-[11px] font-semibold text-red-500 hover:text-red-700 cursor-pointer"
                            title="Xóa mã này"
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Hiển thị {paginatedVouchers.length} / {filteredVouchers.length} mã
              </span>

              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-semibold text-slate-700">
                    Trang {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Modal: Tạo 1 mã voucher xài 1 lần tùy chỉnh */}
      {isSingleCodeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative text-xs">
            <button
              type="button"
              onClick={() => setIsSingleCodeModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-extrabold text-slate-900">
              Tạo 1 Mã Voucher Xài 1 Lần
            </h3>

            <form onSubmit={handleCreateSingleCode} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mã voucher *</label>
                <input
                  type="text"
                  required
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                  placeholder="VD: VC-SALE5, ANVAT1X"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-mono font-extrabold uppercase outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kiểu giảm</label>
                  <select
                    value={customDiscountType}
                    onChange={(e) => setCustomDiscountType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-semibold outline-none"
                  >
                    <option value="percent">Phần trăm (%)</option>
                    <option value="fixed">Tiền mặt (VNĐ)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Mức giảm ({customDiscountType === 'percent' ? '%' : 'VNĐ'}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={customDiscountValue}
                    onChange={(e) => setCustomDiscountValue(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-bold text-emerald-700 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Đơn tối thiểu (VNĐ)</label>
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    value={customMinOrder}
                    onChange={(e) => setCustomMinOrder(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 outline-none"
                  />
                </div>

                {customDiscountType === 'percent' ? (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Tối đa (VNĐ)</label>
                    <input
                      type="number"
                      min="0"
                      step="5000"
                      value={customMaxDiscount}
                      onChange={(e) => setCustomMaxDiscount(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Hạn sử dụng</label>
                    <input
                      type="date"
                      value={customExpiry}
                      onChange={(e) => setCustomExpiry(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 outline-none"
                    />
                  </div>
                )}
              </div>

              {customDiscountType === 'percent' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Hạn sử dụng</label>
                  <input
                    type="date"
                    value={customExpiry}
                    onChange={(e) => setCustomExpiry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              )}

              <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-[11px]">
                Mã này chỉ dùng được <strong>1 lần duy nhất</strong> (Còn 1 lượt → Còn 0 lượt sau khi đặt hàng).
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSingleCodeModalOpen(false)}
                  className="flex-1 py-2 border border-slate-200 rounded-xl font-bold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                >
                  Tạo Mã 1 Lần
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Phát hành hàng loạt N mã xài 1 lần */}
      {isBatchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative text-xs">
            <button
              type="button"
              onClick={() => setIsBatchModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-extrabold text-slate-900">
              Phát Hành Đợt Voucher Xài 1 Lần ({activePromo?.code})
            </h3>

            <form onSubmit={handleCreateBatch} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tên đợt phát hành</label>
                <input
                  type="text"
                  value={batchTitle}
                  onChange={(e) => setBatchTitle(e.target.value)}
                  placeholder={`VD: Đợt ${batchCount} Voucher Dùng 1 Lần`}
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-bold outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tiền tố *</label>
                  <input
                    type="text"
                    required
                    value={batchPrefix}
                    onChange={(e) => setBatchPrefix(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-mono font-bold uppercase outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Số lượng mã *</label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    required
                    value={batchCount}
                    onChange={(e) => setBatchCount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Hiệu lực (ngày) *</label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    required
                    value={batchDays}
                    onChange={(e) => setBatchDays(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-bold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kiểu giảm</label>
                  <select
                    value={batchDiscountType}
                    onChange={(e) => setBatchDiscountType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-semibold outline-none"
                  >
                    <option value="fixed">VNĐ</option>
                    <option value="percent">%</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Mức giảm ({batchDiscountType === 'percent' ? '%' : 'đ'}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={batchDiscountValue}
                    onChange={(e) => setBatchDiscountValue(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-extrabold text-emerald-700 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Đơn tối thiểu</label>
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    value={batchMinOrder}
                    onChange={(e) => setBatchMinOrder(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              </div>

              {batchDiscountType === 'percent' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Giảm tối đa (VNĐ)</label>
                  <input
                    type="number"
                    min="0"
                    step="5000"
                    value={batchMaxDiscount}
                    onChange={(e) => setBatchMaxDiscount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              )}

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-[11px]">
                Tự động sinh <strong>{batchCount} mã</strong> dạng <code>{batchPrefix}-001</code>..., mỗi mã <strong>chỉ xài đúng 1 lần</strong>.
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBatchModalOpen(false)}
                  className="flex-1 py-2 border border-slate-200 rounded-xl font-bold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                >
                  Sinh {batchCount} Mã Ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
