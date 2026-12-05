import React, { useState } from 'react';
import { X, TicketPercent, Trash2 } from 'lucide-react';

export default function PromotionProgramModal({
  editingPromo,
  onClose,
  onSave,
  onDelete,
  products = [],
}) {
  const [code, setCode] = useState(() => editingPromo?.code || editingPromo?.id || '');
  const [name, setName] = useState(() => editingPromo?.name || '');
  const [startDate, setStartDate] = useState(() => editingPromo?.startDate || '2026-12-05');
  const [endDate, setEndDate] = useState(() => editingPromo?.endDate || '2026-12-31');
  const [status, setStatus] = useState(() => editingPromo?.status || 'active');
  const [discountType, setDiscountType] = useState(() => editingPromo?.discountType || 'percent');
  const [discountValue, setDiscountValue] = useState(() => editingPromo?.discountValue ?? 15);
  const [description, setDescription] = useState(() => editingPromo?.description || '');
  const [selectedProdIds, setSelectedProdIds] = useState(
    () => editingPromo?.appliedProductIds || []
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      startDate,
      endDate,
      status,
      discountType,
      discountValue: Number(discountValue) || 0,
      bannerTag: `Ưu đãi ${name.trim().slice(0, 24)}`,
      description: description.trim(),
      appliedProductIds: editingPromo ? undefined : selectedProdIds,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs">
      <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative text-xs max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-orange-50 text-orange-600 rounded-xl border border-orange-200">
            <TicketPercent className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              {editingPromo
                ? 'Chỉnh Sửa Chương Trình Khuyến Mãi'
                : 'Thêm Chương Trình Khuyến Mãi ĂnVặtPro'}
            </h3>
            <p className="text-[11px] text-slate-500">
              Thiết lập thông tin chung; các mục Giảm sản phẩm, Giảm hóa đơn và Voucher xài 1 lần sẽ gắn vào chương trình này.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Mã chương trình</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Tự sinh (VD: AV09)"
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-mono font-bold uppercase outline-none focus:border-orange-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Tên chương trình *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Đại Tiệc Bánh Tráng & Trà Sữa"
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-bold outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Ngày bắt đầu *</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Ngày kết thúc *</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Trạng thái</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-semibold outline-none focus:border-blue-500"
              >
                <option value="active">Đang áp dụng</option>
                <option value="upcoming">Sắp diễn ra</option>
                <option value="paused">Tạm dừng</option>
                <option value="expired">Đã kết thúc</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Kiểu giảm mặc định</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-semibold outline-none focus:border-blue-500"
              >
                <option value="percent">Phần trăm (%)</option>
                <option value="fixed">Tiền mặt (VNĐ)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Mức giảm ({discountType === 'percent' ? '%' : 'đ'})
              </label>
              <input
                type="number"
                min="0"
                step={discountType === 'percent' ? '1' : '1000'}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-bold outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Mô tả chương trình</label>
            <textarea
              rows="2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả nội dung ưu đãi..."
              className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-blue-500"
            />
          </div>

          {!editingPromo && products.length > 0 && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Chọn nhanh sản phẩm áp dụng ban đầu ({selectedProdIds.length} món):
              </label>
              <div className="max-h-32 overflow-y-auto space-y-1 p-2 bg-slate-50 rounded-xl border border-slate-200">
                {products.map((p) => {
                  const checked = selectedProdIds.includes(p.id);
                  return (
                    <label
                      key={p.id}
                      className="flex items-center justify-between p-1.5 hover:bg-white rounded-lg cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedProdIds((prev) =>
                              checked ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                            )
                          }
                          className="rounded text-blue-600"
                        />
                        <span className="font-semibold text-slate-800">{p.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        {p.id} • {Number(p.price).toLocaleString('vi-VN')}đ
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
            {editingPromo && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      `Bạn có chắc chắn muốn xóa chương trình "${editingPromo.name}" cùng các ưu đãi con của nó?`
                    )
                  ) {
                    onDelete(editingPromo.id);
                  }
                }}
                className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-bold flex items-center gap-1.5 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl font-bold"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-xs transition cursor-pointer"
              >
                {editingPromo ? 'Lưu Thay Đổi' : 'Tạo Chương Trình'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
