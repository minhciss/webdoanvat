import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Tag,
  Plus,
  Search,
  Trash2,
  Edit3,
  X,
  Calendar,
  Check,
} from 'lucide-react';
import { getEffectivePromoStatus, formatDiscountPill, formatPromoRange } from './promoHelpers';

export default function ProductDiscountView({
  promotions,
  products,
  selectedPromoId,
  onSelectPromo,
  onBackOverview,
  onOpenCreatePromo,
  onTogglePromoStatus,
  onUpsertProductItem,
  onRemoveProductItem,
}) {
  const [searchProduct, setSearchProduct] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState('');
  const [editingItem, setEditingItem] = useState(null); // { productId, productName, basePrice, discountType, discountValue }

  const activePromo = useMemo(
    () => promotions.find((p) => p.id === selectedPromoId) || promotions[0] || null,
    [promotions, selectedPromoId]
  );

  const productMap = useMemo(() => new Map((products || []).map((p) => [p.id, p])), [products]);

  const appliedItems = useMemo(() => {
    if (!activePromo) return [];
    const items =
      Array.isArray(activePromo.items) && activePromo.items.length > 0
        ? activePromo.items
        : (activePromo.appliedProductIds || []).map((pid) => ({
            productId: pid,
            discountType: activePromo.discountType || 'percent',
            discountValue: Number(activePromo.discountValue) || 0,
          }));

    const q = searchProduct.trim().toLowerCase();
    return items
      .map((it) => ({
        ...it,
        product: productMap.get(it.productId),
      }))
      .filter((row) => {
        if (!q) return true;
        return (
          row.productId.toLowerCase().includes(q) ||
          row.product?.name?.toLowerCase().includes(q) ||
          row.product?.categoryName?.toLowerCase().includes(q)
        );
      });
  }, [activePromo, productMap, searchProduct]);

  const appliedSet = useMemo(
    () => new Set((activePromo?.appliedProductIds || []).map(String)),
    [activePromo]
  );

  const statusObj = getEffectivePromoStatus(activePromo);

  const handleSaveItemDiscount = async (e) => {
    e.preventDefault();
    if (!activePromo || !editingItem) return;
    await onUpsertProductItem(activePromo.id, editingItem.productId, {
      discountType: editingItem.discountType,
      discountValue: Number(editingItem.discountValue) || 0,
    });
    setEditingItem(null);
  };

  return (
    <div className="space-y-5">
      {/* Header & Program Selector */}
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
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                1. Giảm Theo Sản Phẩm (Món Ăn Vặt)
              </h2>
              <p className="text-xs text-slate-500">
                Thiết lập danh sách món ăn vặt và mức giảm riêng (% hoặc VNĐ) cho từng chương trình khuyến mãi.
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
            onClick={onOpenCreatePromo}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm CT Mới</span>
          </button>

          {activePromo && (
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm / Chọn Món Ăn</span>
            </button>
          )}
        </div>
      </div>

      {/* Selected Program Strip */}
      {activePromo && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
              Mã: {activePromo.code || activePromo.id}
            </span>
            <span className="font-bold text-slate-900 text-sm">{activePromo.name}</span>
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              {formatPromoRange(activePromo)}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full border font-semibold ${statusObj.badgeClass}`}>
              {statusObj.label}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onTogglePromoStatus(activePromo.id)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-semibold text-slate-700 cursor-pointer"
          >
            {activePromo.status === 'active' ? 'Tạm dừng CT' : 'Kích hoạt CT'}
          </button>
        </div>
      )}

      {/* Product Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Sản Phẩm Áp Dụng ({appliedItems.length} món)
            </h3>
            <p className="text-xs text-slate-500">
              Bấm &quot;Sửa giảm giá&quot; để điều chỉnh % hoặc số tiền giảm riêng cho từng món.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchProduct}
              onChange={(e) => setSearchProduct(e.target.value)}
              placeholder="Tìm tên hoặc mã món ăn..."
              className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {appliedItems.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400 space-y-2">
            <p>Chưa có sản phẩm nào trong chương trình này.</p>
            {activePromo && (
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold cursor-pointer"
              >
                + Chọn sản phẩm áp dụng ngay
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                  <th className="py-3 px-4">Sản phẩm</th>
                  <th className="py-3 px-3">Danh mục</th>
                  <th className="py-3 px-3">Giá niêm yết</th>
                  <th className="py-3 px-3 text-center">Mức giảm</th>
                  <th className="py-3 px-3">Giá sau giảm</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appliedItems.map((it) => {
                  const p = it.product;
                  const basePrice = Number(p?.price) || 0;
                  const discAmount =
                    it.discountType === 'fixed'
                      ? Number(it.discountValue) || 0
                      : Math.round((basePrice * (Number(it.discountValue) || 0)) / 100);
                  const finalPrice = Math.max(0, basePrice - discAmount);

                  return (
                    <tr key={it.productId} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4">
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-900">{p?.name || it.productId}</p>
                          <p className="text-[11px] font-mono text-slate-400">Mã: {it.productId}</p>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{p?.categoryName || '—'}</td>
                      <td className="py-3 px-3 text-slate-500 line-through">
                        {basePrice.toLocaleString('vi-VN')} đ
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 font-bold text-[11px]">
                          {formatDiscountPill(it.discountType, it.discountValue)}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-extrabold text-orange-600 text-sm">
                        {finalPrice.toLocaleString('vi-VN')} đ
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingItem({
                              productId: it.productId,
                              productName: p?.name || it.productId,
                              basePrice,
                              discountType: it.discountType || 'percent',
                              discountValue: it.discountValue ?? 10,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-orange-200 text-orange-700 hover:bg-orange-50 font-semibold cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Sửa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveProductItem(activePromo.id, it.productId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Gỡ</span>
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

      {/* Modal: Chọn sản phẩm tham gia */}
      {isAddModalOpen && activePromo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative text-xs">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Chọn Sản Phẩm Giảm Giá ({activePromo.code})
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Món mới thêm sẽ áp dụng mức mặc định -{activePromo.discountValue}
                {activePromo.discountType === 'fixed' ? 'đ' : '%'} (có thể sửa riêng từng món sau).
              </p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={modalSearch}
                onChange={(e) => setModalSearch(e.target.value)}
                placeholder="Tìm món ăn trong thực đơn..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
              />
            </div>

            <div className="max-h-72 overflow-y-auto space-y-1.5 p-2 bg-slate-50 rounded-2xl border border-slate-200">
              {products
                .filter((p) => {
                  const q = modalSearch.trim().toLowerCase();
                  return (
                    !q ||
                    p.name.toLowerCase().includes(q) ||
                    p.id.toLowerCase().includes(q)
                  );
                })
                .map((p) => {
                  const checked = appliedSet.has(p.id);
                  return (
                    <div
                      key={p.id}
                      onClick={() =>
                        checked
                          ? onRemoveProductItem(activePromo.id, p.id)
                          : onUpsertProductItem(activePromo.id, p.id, {
                              discountType: activePromo.discountType || 'percent',
                              discountValue: activePromo.discountValue || 10,
                            })
                      }
                      className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition ${
                        checked
                          ? 'bg-orange-50 border border-orange-200 text-orange-950'
                          : 'hover:bg-white text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center border ${
                            checked
                              ? 'bg-orange-600 border-orange-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </div>
                        <div>
                          <span className="font-bold block">{p.name}</span>
                          <span className="text-[10px] text-slate-400">
                            {p.id} • {Number(p.price).toLocaleString('vi-VN')} đ
                          </span>
                        </div>
                      </div>

                      {checked && (
                        <span className="text-[10px] font-bold text-orange-700 bg-white px-2 py-0.5 rounded-full border border-orange-200">
                          Đang áp dụng
                        </span>
                      )}
                    </div>
                  );
                })}
            </div>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold cursor-pointer"
            >
              Hoàn Tất
            </button>
          </div>
        </div>
      )}

      {/* Modal: Sửa mức giảm riêng từng sản phẩm */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl relative text-xs">
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-extrabold text-slate-900">
              Sửa Mức Giảm Sản Phẩm
            </h3>
            <p className="text-xs text-slate-600 font-semibold">
              {editingItem.productName} (Giá gốc: {editingItem.basePrice.toLocaleString('vi-VN')} đ)
            </p>

            <form onSubmit={handleSaveItemDiscount} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Kiểu giảm</label>
                <select
                  value={editingItem.discountType}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, discountType: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold outline-none"
                >
                  <option value="percent">Giảm theo phần trăm (%)</option>
                  <option value="fixed">Giảm trực tiếp số tiền (VNĐ)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Giá trị giảm ({editingItem.discountType === 'percent' ? '%' : 'VNĐ'})
                </label>
                <input
                  type="number"
                  min="1"
                  max={editingItem.discountType === 'percent' ? 90 : editingItem.basePrice}
                  required
                  value={editingItem.discountValue}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, discountValue: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-extrabold text-blue-700 outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="flex-1 py-2 border border-slate-200 rounded-xl font-bold text-slate-600"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Lưu Mức Giảm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
