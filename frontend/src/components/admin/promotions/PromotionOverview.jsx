import React, { useState, useMemo } from 'react';
import {
  Flame,
  Ticket,
  Plus,
  Search,
  Edit3,
  UtensilsCrossed,
  Receipt,
  Clock,
  CheckCircle2,
  PauseCircle,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  ArrowUpRight,
} from 'lucide-react';
import {
  getEffectivePromoStatus,
  formatDiscountPill,
  formatPromoRange,
  getProgramBreakdown,
} from './promoHelpers';
import { formatVNDate } from '../../../utils/promotions';

const PAGE_SIZE = 6;
const VOUCHER_PREVIEW_SIZE = 5;

function StatusPill({ statusObj }) {
  const Icon =
    statusObj.key === 'active'
      ? CheckCircle2
      : statusObj.key === 'paused'
        ? PauseCircle
        : Clock;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap ${statusObj.badgeClass}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{statusObj.label}</span>
    </span>
  );
}

export default function PromotionOverview({
  promotions,
  products,
  invoiceTiers,
  singleUseCampaigns,
  selectedPromoId,
  onSelectPromo,
  onOpenCreatePromo,
  onOpenEditPromo,
  onNavigateSubTab,
  onCopyCode,
  copiedCode,
}) {
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [detailTab, setDetailTab] = useState('product'); // 'product' | 'invoice' | 'single_use'
  const [voucherQuery, setVoucherQuery] = useState('');
  const [voucherPage, setVoucherPage] = useState(1);

  const productMap = useMemo(() => {
    const map = new Map();
    for (const p of products || []) {
      map.set(p.id, p);
    }
    return map;
  }, [products]);

  const filteredPromos = useMemo(() => {
    const q = appliedSearch.trim().toLowerCase();
    if (!q) return promotions;
    return promotions.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.code?.toLowerCase().includes(q) ||
        p.id?.toLowerCase().includes(q)
    );
  }, [promotions, appliedSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredPromos.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIdx = (safePage - 1) * PAGE_SIZE;
  const paginatedPromos = filteredPromos.slice(pageStartIdx, pageStartIdx + PAGE_SIZE);

  const activePromo = useMemo(() => {
    return (
      filteredPromos.find((p) => p.id === selectedPromoId) ||
      promotions.find((p) => p.id === selectedPromoId) ||
      filteredPromos[0] ||
      promotions[0] ||
      null
    );
  }, [filteredPromos, promotions, selectedPromoId]);

  const breakdown = useMemo(
    () => getProgramBreakdown(activePromo, invoiceTiers, singleUseCampaigns),
    [activePromo, invoiceTiers, singleUseCampaigns]
  );

  const filteredVouchers = useMemo(() => {
    const q = voucherQuery.trim().toLowerCase();
    if (!q) return breakdown.vouchers;
    return breakdown.vouchers.filter((v) => v.code?.toLowerCase().includes(q));
  }, [breakdown.vouchers, voucherQuery]);

  const voucherTotalPages = Math.max(1, Math.ceil(filteredVouchers.length / VOUCHER_PREVIEW_SIZE));
  const safeVoucherPage = Math.min(voucherPage, voucherTotalPages);
  const visibleVouchers = filteredVouchers.slice(
    (safeVoucherPage - 1) * VOUCHER_PREVIEW_SIZE,
    safeVoucherPage * VOUCHER_PREVIEW_SIZE
  );

  const handleSelectRow = (promoId) => {
    onSelectPromo(promoId);
    setVoucherPage(1);
    setVoucherQuery('');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setAppliedSearch(searchInput);
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setAppliedSearch('');
    setCurrentPage(1);
  };

  const activeStatus = getEffectivePromoStatus(activePromo);

  return (
    <div className="space-y-4">
      {/* 1. Top Page Header - Phong cách ĂnVặtPro */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Chương Trình Khuyến Mãi ĂnVặtPro
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Quản lý ưu đãi món ăn vặt theo 3 mục con: Giảm theo sản phẩm, Giảm theo mức hóa đơn & Voucher xài 1 lần
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCreatePromo}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-full text-xs font-bold shadow-xs transition inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Chương Trình</span>
        </button>
      </div>

      {/* 2. Search Bar Card */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white p-2 rounded-2xl border border-orange-100 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center gap-2 focus-within:border-orange-400 transition"
      >
        <input
          type="text"
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
            setAppliedSearch(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Nhập mã (AV01...) hoặc tên chương trình ăn vặt..."
          className="flex-1 px-4 py-2 bg-white rounded-full text-xs text-slate-800 placeholder:text-slate-400 outline-none"
        />
        <div className="flex items-center gap-2 shrink-0 px-1">
          <button
            type="submit"
            className="px-4 py-2 rounded-full border border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Tìm kiếm</span>
          </button>
          <button
            type="button"
            onClick={handleClearSearch}
            className="px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition cursor-pointer"
          >
            Xóa tìm kiếm
          </button>
        </div>
      </form>

      {/* 3. Master-Detail Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT CARD: Danh Sách Chương Trình Khuyến Mãi */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-5 pb-3 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Danh Sách Chương Trình Quán Ăn Vặt
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Bấm vào một chương trình để xem chi tiết ưu đãi món, hóa đơn và voucher 1 lần bên phải.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[11px] font-bold whitespace-nowrap">
              {filteredPromos.length} chương trình
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600 text-[11px] font-bold">
                  <th className="py-3 pl-4 pr-2">Chương Trình</th>
                  <th className="py-3 px-2">Thời Gian</th>
                  <th className="py-3 px-2">Trạng Thái</th>
                  <th className="py-3 pl-2 pr-4 text-right whitespace-nowrap">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedPromos.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-10 text-center text-slate-400">
                      Không tìm thấy chương trình khuyến mãi phù hợp.
                    </td>
                  </tr>
                ) : (
                  paginatedPromos.map((promo) => {
                    const isSelected = activePromo?.id === promo.id;
                    const st = getEffectivePromoStatus(promo);

                    return (
                      <tr
                        key={promo.id}
                        onClick={() => handleSelectRow(promo.id)}
                        className={`cursor-pointer transition ${
                          isSelected
                            ? 'bg-orange-50/90 border-l-4 border-l-orange-600'
                            : 'hover:bg-orange-50/35 border-l-4 border-l-transparent'
                        }`}
                      >
                        <td className="py-3 pl-4 pr-2">
                          <div className="font-bold text-slate-900 text-xs leading-snug">
                            {promo.name}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 font-mono">
                            Mã: {promo.code || promo.id}
                          </div>
                        </td>

                        <td className="py-3 px-2 text-[11px] text-slate-600 font-medium leading-snug xl:whitespace-nowrap">
                          {formatPromoRange(promo)}
                        </td>

                        <td className="py-3 px-2">
                          <StatusPill statusObj={st} />
                        </td>

                        <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenEditPromo(promo);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-orange-300 bg-white hover:bg-orange-50 text-orange-700 text-[11px] font-semibold transition cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Sửa</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              {filteredPromos.length === 0
                ? 'Hiển thị 0 chương trình'
                : `Hiển thị ${pageStartIdx + 1}–${Math.min(
                    pageStartIdx + PAGE_SIZE,
                    filteredPromos.length
                  )} / ${filteredPromos.length} chương trình`}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-orange-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="font-semibold text-slate-700 px-1">
                Trang {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-orange-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT CARD: CHI TIẾT CHƯƠNG TRÌNH */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
          {!activePromo ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Chọn một chương trình bên trái để xem chi tiết ưu đãi.
            </div>
          ) : (
            <>
              {/* Detail Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-orange-600 block">
                    CHI TIẾT ƯU ĐÃI QUÁN ĂN VẶT
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-0.5 leading-snug">
                    {activePromo.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Mã: <strong className="text-slate-700">{activePromo.code || activePromo.id}</strong>{' '}
                    · {formatPromoRange(activePromo)}
                  </p>
                  {activePromo.description && (
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                      {activePromo.description}
                    </p>
                  )}
                </div>

                <StatusPill statusObj={activeStatus} />
              </div>

              {/* 3 Sub-Category Pill Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDetailTab('product')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    detailTab === 'product'
                      ? 'bg-orange-600 text-white border-orange-700 shadow-xs'
                      : 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100'
                  }`}
                >
                  <UtensilsCrossed className="w-3.5 h-3.5" />
                  <span>{breakdown.productItems.length} món giảm giá</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDetailTab('invoice')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    detailTab === 'invoice'
                      ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                      : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>{breakdown.tiers.length} giảm hóa đơn</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDetailTab('single_use')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    detailTab === 'single_use'
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  <Ticket className="w-3.5 h-3.5" />
                  <span>{breakdown.vouchers.length} voucher 1 lần</span>
                </button>
              </div>

              {/* Inner Sub-List Card */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                {/* SUB-TAB 1: GIẢM THEO SẢN PHẨM */}
                {detailTab === 'product' && (
                  <>
                    <div className="px-4 py-3 bg-orange-50/50 border-b border-orange-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                        <UtensilsCrossed className="w-4 h-4 text-orange-600" />
                        <span>Món ăn vặt áp dụng</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[11px] font-bold">
                          {breakdown.productItems.length} món
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigateSubTab('promo-products', activePromo.id)}
                          className="text-[11px] font-bold text-orange-600 hover:text-orange-800 inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <span>Thiết lập</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
                      {breakdown.productItems.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400 space-y-2">
                          <p>Chưa có món ăn vặt nào trong chương trình này.</p>
                          <button
                            type="button"
                            onClick={() => onNavigateSubTab('promo-products', activePromo.id)}
                            className="px-3 py-1.5 rounded-xl bg-orange-50 text-orange-700 font-bold border border-orange-200 hover:bg-orange-100 cursor-pointer"
                          >
                            + Chọn món ăn giảm giá
                          </button>
                        </div>
                      ) : (
                        breakdown.productItems.map((item) => {
                          const prod = productMap.get(item.productId);
                          const basePrice = Number(prod?.price) || 0;
                          const discAmt =
                            item.discountType === 'fixed'
                              ? Number(item.discountValue) || 0
                              : Math.round((basePrice * (Number(item.discountValue) || 0)) / 100);
                          const promoPrice = Math.max(0, basePrice - discAmt);
                          const discountPill = formatDiscountPill(
                            item.discountType,
                            item.discountValue
                          );

                          return (
                            <div
                              key={item.productId}
                              className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-orange-50/30 transition"
                            >
                              <div className="min-w-0 space-y-0.5">
                                <p className="font-bold text-slate-900 text-xs truncate">
                                  {prod?.name || item.productId}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  <span className="font-mono">Mã: {item.productId}</span>
                                  {prod ? (
                                    <>
                                      {' · '}
                                      <span className="line-through text-slate-400">
                                        {basePrice.toLocaleString('vi-VN')}đ
                                      </span>{' '}
                                      <strong className="text-orange-600">
                                        {promoPrice.toLocaleString('vi-VN')}đ
                                      </strong>
                                    </>
                                  ) : null}
                                </p>
                              </div>

                              <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[11px] font-bold shrink-0">
                                {discountPill}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                )}

                {/* SUB-TAB 2: GIẢM THEO MỨC HÓA ĐƠN */}
                {detailTab === 'invoice' && (
                  <>
                    <div className="px-4 py-3 bg-rose-50/50 border-b border-rose-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                        <Receipt className="w-4 h-4 text-rose-600" />
                        <span>Giảm giá theo mức hóa đơn</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
                          {breakdown.tiers.length} mức
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigateSubTab('promo-invoices', activePromo.id)}
                          className="text-[11px] font-bold text-rose-600 hover:text-rose-800 inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <span>Thiết lập</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
                      {breakdown.tiers.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400 space-y-2">
                          <p>Chương trình này chưa có mức giảm theo hóa đơn.</p>
                          <button
                            type="button"
                            onClick={() => onNavigateSubTab('promo-invoices', activePromo.id)}
                            className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 font-bold border border-rose-200 hover:bg-rose-100 cursor-pointer"
                          >
                            + Thiết lập mức hóa đơn
                          </button>
                        </div>
                      ) : (
                        breakdown.tiers.map((tier) => (
                          <div
                            key={tier.id}
                            className={`px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-rose-50/30 transition ${
                              !tier.active ? 'opacity-55' : ''
                            }`}
                          >
                            <div className="min-w-0 space-y-0.5">
                              <p className="font-bold text-slate-900 text-xs sm:text-[13px]">
                                Đơn từ {Number(tier.minOrder).toLocaleString('vi-VN')} đ
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Tự động trừ vào giỏ hàng
                                {tier.gift ? ` · 🎁 ${tier.gift}` : ''}
                              </p>
                            </div>

                            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold shrink-0">
                              {formatDiscountPill(tier.discountType, tier.discountValue)}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                )}

                {/* SUB-TAB 3: VOUCHER XÀI 1 LẦN */}
                {detailTab === 'single_use' && (
                  <>
                    <div className="px-4 py-3 bg-emerald-50/50 border-b border-emerald-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                        <Ticket className="w-4 h-4 text-emerald-600" />
                        <span>Mã Voucher (Xài 1 lần)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                          {breakdown.vouchers.length} mã
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigateSubTab('promo-vouchers', activePromo.id)}
                          className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <span>Thiết lập</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {breakdown.vouchers.length > 5 && (
                      <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
                        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <input
                          type="text"
                          value={voucherQuery}
                          onChange={(e) => {
                            setVoucherQuery(e.target.value);
                            setVoucherPage(1);
                          }}
                          placeholder="Lọc nhanh mã voucher..."
                          className="w-full text-[11px] bg-transparent outline-none text-slate-700"
                        />
                        <span className="text-[10px] font-semibold text-emerald-700 whitespace-nowrap">
                          Còn {breakdown.unusedVoucherCount}/{breakdown.vouchers.length} lượt
                        </span>
                      </div>
                    )}

                    <div className="divide-y divide-slate-100">
                      {visibleVouchers.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400 space-y-2">
                          <p>Chưa có mã voucher xài 1 lần cho chương trình này.</p>
                          <button
                            type="button"
                            onClick={() => onNavigateSubTab('promo-vouchers', activePromo.id)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                          >
                            + Phát hành Voucher xài 1 lần
                          </button>
                        </div>
                      ) : (
                        visibleVouchers.map((v) => {
                          const isCopied = copiedCode === v.code;
                          const maxDisc =
                            v.maxDiscount !== null && v.maxDiscount !== undefined
                              ? v.maxDiscount
                              : v.discountType === 'fixed'
                                ? v.discountValue
                                : null;

                          return (
                            <div
                              key={v.id || v.code}
                              className={`px-4 py-3 flex items-center justify-between gap-3 hover:bg-emerald-50/30 transition ${
                                v.isUsed ? 'opacity-65' : ''
                              }`}
                            >
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`font-extrabold text-xs tracking-wide font-mono ${
                                      v.isUsed ? 'line-through text-slate-500' : 'text-amber-800'
                                    }`}
                                  >
                                    {v.code}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onCopyCode(v.code, 'mã voucher')}
                                    className="p-0.5 text-slate-400 hover:text-emerald-700 cursor-pointer"
                                    title="Sao chép mã"
                                  >
                                    {isCopied ? (
                                      <Check className="w-3 h-3 text-emerald-600" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>

                                <p className="text-[11px] text-slate-500">
                                  Đơn từ {Number(v.minOrder).toLocaleString('vi-VN')} đ
                                  {maxDisc
                                    ? ` · Tối đa ${Number(maxDisc).toLocaleString('vi-VN')} đ`
                                    : ''}
                                  {v.expiresAt ? ` · Hạn ${formatVNDate(v.expiresAt)}` : ''}
                                </p>

                                <p className="text-[11px] text-slate-600">
                                  Còn{' '}
                                  <strong className={v.isUsed ? 'text-slate-500' : 'text-emerald-700'}>
                                    {v.isUsed ? 0 : 1}
                                  </strong>{' '}
                                  lượt{' '}
                                  <span className="text-[10px] text-slate-400">
                                    (Xài 1 lần)
                                  </span>
                                </p>
                              </div>

                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold shrink-0">
                                {formatDiscountPill(v.discountType, v.discountValue)}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {filteredVouchers.length > VOUCHER_PREVIEW_SIZE && (
                      <div className="px-4 py-2.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                        <span>
                          Trang {safeVoucherPage} / {voucherTotalPages} ({filteredVouchers.length} mã)
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={safeVoucherPage <= 1}
                            onClick={() => setVoucherPage((p) => Math.max(1, p - 1))}
                            className="px-2 py-0.5 rounded border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
                          >
                            Trước
                          </button>
                          <button
                            type="button"
                            disabled={safeVoucherPage >= voucherTotalPages}
                            onClick={() => setVoucherPage((p) => Math.min(voucherTotalPages, p + 1))}
                            className="px-2 py-0.5 rounded border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
                          >
                            Sau
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
