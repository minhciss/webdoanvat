import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Receipt,
  Plus,
  Edit3,
  Trash2,
  Gift,
  CheckCircle2,
  X,
  Calendar,
} from 'lucide-react';
import { calculateTierDiscount } from '../../../utils/promotions';
import { getEffectivePromoStatus, formatDiscountPill, formatPromoRange } from './promoHelpers';

export default function InvoiceDiscountView({
  promotions,
  invoiceTiers,
  selectedPromoId,
  onSelectPromo,
  onBackOverview,
  onCreateTier,
  onUpdateTier,
  onDeleteTier,
  onToggleTier,
}) {
  const [simCartAmount, setSimCartAmount] = useState(550000);
  const [tierModal, setTierModal] = useState(null); // null | { mode: 'create'|'edit', data }

  const activePromo = useMemo(
    () => promotions.find((p) => p.id === selectedPromoId) || promotions[0] || null,
    [promotions, selectedPromoId]
  );

  const promoTiers = useMemo(() => {
    if (!activePromo) return [];
    return (invoiceTiers || [])
      .filter((t) => t.promoId === activePromo.id)
      .sort((a, b) => Number(a.minOrder) - Number(b.minOrder));
  }, [invoiceTiers, activePromo]);

  const simResult = useMemo(() => {
    const eligible = promoTiers
      .filter((t) => t.active && simCartAmount >= Number(t.minOrder))
      .sort((a, b) => {
        const diff =
          calculateTierDiscount(simCartAmount, b) - calculateTierDiscount(simCartAmount, a);
        return diff !== 0 ? diff : Number(b.minOrder) - Number(a.minOrder);
      });

    const bestTier = eligible[0] || null;
    const bestDiscount = bestTier ? calculateTierDiscount(simCartAmount, bestTier) : 0;

    const nextTier = promoTiers
      .filter((t) => t.active && Number(t.minOrder) > simCartAmount)
      .sort((a, b) => Number(a.minOrder) - Number(b.minOrder))[0];

    const firstTier = promoTiers
      .filter((t) => t.active)
      .sort((a, b) => Number(a.minOrder) - Number(b.minOrder))[0];

    return { bestTier, bestDiscount, nextTier, firstTier };
  }, [promoTiers, simCartAmount]);

  const openCreateModal = () => {
    setTierModal({
      mode: 'create',
      data: {
        promoId: activePromo?.id || null,
        title: '',
        minOrder: 200000,
        discountType: 'fixed',
        discountValue: 20000,
        maxDiscount: '',
        gift: '',
        description: '',
      },
    });
  };

  const openEditModal = (tier) => {
    setTierModal({
      mode: 'edit',
      data: {
        ...tier,
        maxDiscount: tier.maxDiscount ?? '',
      },
    });
  };

  const handleSaveTier = async (e) => {
    e.preventDefault();
    if (!tierModal) return;
    const d = tierModal.data;
    const payload = {
      promoId: d.promoId || activePromo?.id || null,
      title: String(d.title || '').trim() || `Đơn từ ${Number(d.minOrder).toLocaleString('vi-VN')}đ`,
      minOrder: Number(d.minOrder) || 0,
      discountType: d.discountType || 'fixed',
      discountValue: Number(d.discountValue) || 0,
      maxDiscount:
        d.discountType === 'percent' && d.maxDiscount !== '' && d.maxDiscount !== null
          ? Number(d.maxDiscount)
          : null,
      gift: String(d.gift || '').trim(),
      description: String(d.description || '').trim(),
    };

    if (tierModal.mode === 'create') {
      await onCreateTier(payload);
    } else {
      await onUpdateTier(d.id, payload);
    }
    setTierModal(null);
  };

  const statusObj = getEffectivePromoStatus(activePromo);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBackOverview}
            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-800 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại Chương trình khuyến mãi</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 border border-orange-200 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                2. Giảm Theo Mức Hóa Đơn
              </h2>
              <p className="text-xs text-slate-500">
                Tự động áp dụng chiết khấu bậc thang (% hoặc VNĐ) khi tổng giá trị hóa đơn đạt ngưỡng.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activePromo?.id || ''}
            onChange={(e) => onSelectPromo(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-orange-500"
          >
            {promotions.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.code || p.id}] {p.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Mức Hóa Đơn</span>
          </button>
        </div>
      </div>

      {/* Selected Program Info */}
      {activePromo && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
              Mã: {activePromo.code || activePromo.id}
            </span>
            <span className="font-bold text-slate-900 text-sm">{activePromo.name}</span>
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-orange-600" />
              {formatPromoRange(activePromo)}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full border font-semibold ${statusObj.badgeClass}`}>
              {statusObj.label}
            </span>
          </div>

          <span className="text-xs font-bold text-orange-700 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
            {promoTiers.length} mức cấu hình
          </span>
        </div>
      )}

      {/* Tier Cards */}
      {promoTiers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 text-xs text-slate-500">
          <p>Chương trình này chưa thiết lập mức giảm theo hóa đơn nào.</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold cursor-pointer"
          >
            + Tạo Mức Giảm Hóa Đơn Đầu Tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {promoTiers.map((tier, idx) => (
            <div
              key={tier.id}
              className={`bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col justify-between transition ${
                !tier.active ? 'opacity-65' : ''
              }`}
            >
              <div>
                <div className="p-4 bg-gradient-to-r from-orange-600 to-amber-600 text-white flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider opacity-85 block">
                      MỨC {idx + 1}
                    </span>
                    <h4 className="text-sm font-extrabold">{tier.title}</h4>
                  </div>
                  <span className="text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-xl whitespace-nowrap">
                    {formatDiscountPill(tier.discountType, tier.discountValue)}
                  </span>
                </div>

                <div className="p-4 space-y-3 text-xs text-slate-600">
                  <div className="p-3 bg-orange-50/70 rounded-xl border border-orange-100 flex items-center justify-between">
                    <span className="font-bold text-slate-600">Điều kiện đơn từ:</span>
                    <span className="text-sm font-extrabold text-slate-900">
                      {Number(tier.minOrder).toLocaleString('vi-VN')} đ
                    </span>
                  </div>

                  {tier.discountType === 'percent' && tier.maxDiscount && (
                    <p className="text-[11px] text-orange-700 font-semibold">
                      Giảm tối đa: {Number(tier.maxDiscount).toLocaleString('vi-VN')} đ
                    </p>
                  )}

                  {tier.gift && (
                    <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 space-y-0.5">
                      <span className="font-bold flex items-center gap-1 text-[11px]">
                        <Gift className="w-3.5 h-3.5 text-amber-600" /> Quà tặng kèm:
                      </span>
                      <p className="text-[11px] font-semibold">{tier.gift}</p>
                    </div>
                  )}

                  <div className="space-y-1 text-[11px] text-slate-500 pt-1">
                    <p className="flex justify-between">
                      <span>Số đơn đã áp dụng:</span>
                      <strong className="text-slate-800">{tier.appliedCount || 0} đơn</strong>
                    </p>
                    <p className="flex justify-between">
                      <span>Tổng tiền đã giảm:</span>
                      <strong className="text-slate-800">
                        {Number(tier.totalDiscountGiven || 0).toLocaleString('vi-VN')} đ
                      </strong>
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => onToggleTier(tier.id)}
                  className={`px-3 py-1 rounded-full font-bold text-[11px] cursor-pointer ${
                    tier.active
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {tier.active ? 'Đang kích hoạt' : 'Tạm ngưng'}
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(tier)}
                    className="p-1.5 text-slate-500 hover:text-orange-600 hover:bg-white rounded-lg cursor-pointer"
                    title="Chỉnh sửa"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Xóa mức giảm "${tier.title}"?`)) {
                        onDeleteTier(tier.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-white rounded-lg cursor-pointer"
                    title="Xóa mức"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Simulator Widget */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h4 className="text-sm font-extrabold text-slate-900">
            Mô Phỏng Chiết Khấu Hóa Đơn ({activePromo?.code})
          </h4>
          <span className="text-xs text-slate-500">
            Kiểm tra mức giảm tự động theo giá trị giỏ hàng
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div className="space-y-3">
            <label className="font-bold text-slate-700 block">
              Nhập giá trị giỏ hàng giả lập (VNĐ):
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                type="number"
                step="50000"
                min="0"
                value={simCartAmount}
                onChange={(e) => setSimCartAmount(Number(e.target.value) || 0)}
                className="flex-1 min-w-[140px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-extrabold text-sm text-slate-900 outline-none focus:border-orange-500"
              />
              <div className="flex gap-1.5">
                {[250000, 550000, 1200000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setSimCartAmount(amt)}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-slate-700 cursor-pointer"
                  >
                    {amt >= 1000000 ? `${amt / 1000000}Tr` : `${amt / 1000}K`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <span className="font-extrabold text-slate-700 block text-[11px] uppercase tracking-wider">
              Kết Quả Tính Chiết Khấu:
            </span>

            {simResult.bestTier ? (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-700 font-extrabold text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Đạt: {simResult.bestTier.title}</span>
                </div>
                <p className="text-xs text-slate-600">
                  Giảm trực tiếp:{' '}
                  <strong className="text-orange-700 font-extrabold text-sm">
                    -{simResult.bestDiscount.toLocaleString('vi-VN')} đ
                  </strong>
                </p>
                {simResult.bestTier.gift && (
                  <p className="text-xs text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-200">
                    🎁 {simResult.bestTier.gift}
                  </p>
                )}
                <p className="text-xs font-extrabold text-slate-900 pt-1">
                  Thực thu:{' '}
                  {Math.max(0, simCartAmount - simResult.bestDiscount).toLocaleString('vi-VN')} đ
                </p>
              </div>
            ) : (
              <div className="text-slate-500 py-1">
                <p className="text-amber-700 font-semibold">
                  Chưa đạt ngưỡng giảm giá nào của chương trình này.
                </p>
                {simResult.firstTier && (
                  <p className="text-[11px] text-slate-500 mt-1">
                    Cần mua thêm{' '}
                    <strong>
                      {Math.max(0, Number(simResult.firstTier.minOrder) - simCartAmount).toLocaleString(
                        'vi-VN'
                      )}{' '}
                      đ
                    </strong>{' '}
                    để đạt {simResult.firstTier.title}.
                  </p>
                )}
              </div>
            )}

            {simResult.nextTier && (
              <div className="pt-2 border-t border-slate-200 text-[11px] text-orange-700">
                💡 Mua thêm{' '}
                <strong>
                  {(Number(simResult.nextTier.minOrder) - simCartAmount).toLocaleString('vi-VN')} đ
                </strong>{' '}
                để lên {simResult.nextTier.title} (
                {formatDiscountPill(
                  simResult.nextTier.discountType,
                  simResult.nextTier.discountValue
                )}
                )
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create / Edit Tier Modal */}
      {tierModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative text-xs">
            <button
              type="button"
              onClick={() => setTierModal(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="p-2 bg-orange-50 text-orange-600 rounded-xl border border-orange-200">
                <Receipt className="w-4 h-4" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">
                {tierModal.mode === 'create'
                  ? 'Thêm Mức Giảm Hóa Đơn Mới'
                  : 'Chỉnh Sửa Mức Giảm Hóa Đơn'}
              </h3>
            </div>

            <form onSubmit={handleSaveTier} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tên hiển thị</label>
                <input
                  type="text"
                  value={tierModal.data.title}
                  onChange={(e) =>
                    setTierModal({
                      ...tierModal,
                      data: { ...tierModal.data, title: e.target.value },
                    })
                  }
                  placeholder="VD: Đơn từ 200.000đ"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-bold outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Ngưỡng đơn từ (VNĐ) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    required
                    value={tierModal.data.minOrder}
                    onChange={(e) =>
                      setTierModal({
                        ...tierModal,
                        data: { ...tierModal.data, minOrder: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kiểu giảm</label>
                  <select
                    value={tierModal.data.discountType}
                    onChange={(e) =>
                      setTierModal({
                        ...tierModal,
                        data: { ...tierModal.data, discountType: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-semibold outline-none"
                  >
                    <option value="fixed">Số tiền (VNĐ)</option>
                    <option value="percent">Phần trăm (%)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Giá trị giảm ({tierModal.data.discountType === 'percent' ? '%' : 'VNĐ'}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={tierModal.data.discountValue}
                    onChange={(e) =>
                      setTierModal({
                        ...tierModal,
                        data: { ...tierModal.data, discountValue: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-extrabold text-orange-700 outline-none"
                  />
                </div>

                {tierModal.data.discountType === 'percent' && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Giảm tối đa (VNĐ)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="5000"
                      value={tierModal.data.maxDiscount}
                      onChange={(e) =>
                        setTierModal({
                          ...tierModal,
                          data: { ...tierModal.data, maxDiscount: e.target.value },
                        })
                      }
                      placeholder="Không giới hạn"
                      className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Quà tặng đính kèm (Tùy chọn)
                </label>
                <input
                  type="text"
                  value={tierModal.data.gift}
                  onChange={(e) =>
                    setTierModal({
                      ...tierModal,
                      data: { ...tierModal.data, gift: e.target.value },
                    })
                  }
                  placeholder="VD: Freeship + Tặng Trà Sữa Size L"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTierModal(null)}
                  className="flex-1 py-2 border border-slate-200 rounded-xl font-bold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold"
                >
                  {tierModal.mode === 'create' ? 'Tạo Mức Giảm' : 'Lưu Thay Đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
