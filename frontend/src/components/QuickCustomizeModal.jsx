import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Plus,
  Minus,
  Sparkles,
  Flame,
  Check,
  Coffee,
  ShoppingBag,
  Info,
  Droplets,
  Star,
} from 'lucide-react';

// Dữ liệu topping cho MÓN ĂN (Tham khảo GrabFood)
const FOOD_TOPPINGS = [
  { id: 'top-bo', name: 'Sốt Bơ Trứng Muối Độc Quyền', price: 5000, icon: '🧈' },
  { id: 'top-topmo', name: 'Tóp Mỡ Da Heo Chiên Giòn', price: 5000, icon: '🥓' },
  { id: 'top-hanhphi', name: 'Hành Phi Vàng Giòn Rụm', price: 3000, icon: '🧅' },
  { id: 'top-khobo', name: 'Khô Bò Đen Cháy Tỏi Xé Sợi', price: 10000, icon: '🥩' },
  { id: 'top-trungcut', name: 'Trứng Cút Lòng Đào (2 quả)', price: 5000, icon: '🥚' },
  { id: 'top-tuongot', name: 'Tương Ớt & Nước Chấm Thêm', price: 0, icon: '🥢' },
];

// Dữ liệu topping cho NƯỚC & ĐỒ UỐNG (Tham khảo GrabFood)
const DRINK_TOPPINGS = [
  { id: 'top-tranchau', name: 'Trân Châu Hoàng Kim Đường Đen', price: 5000, icon: '🧋' },
  { id: 'top-kemcheese', name: 'Kem Cheese Macchiato Béo Mặn', price: 10000, icon: '🧀' },
  { id: 'top-thachdua', name: 'Thạch Cùi Dừa Non Giòn Sần Sật', price: 5000, icon: '🥥' },
  { id: 'top-pudding', name: 'Thạch Pudding Trứng Béo Mịn', price: 6000, icon: '🍮' },
  { id: 'top-khucbach', name: 'Khúc Bạch Phô Mai Cắn Ngập Răng', price: 8000, icon: '🧊' },
];

// Cấp độ cay cho món ăn
const SPICE_OPTIONS = [
  { id: 'sp-none', label: 'Không cay', desc: 'Dành cho người không ăn được cay', icon: '❄️' },
  { id: 'sp-mild', label: 'Cay nhẹ', desc: 'Cay the the nhè nhẹ, thơm ngon', icon: '🌶️' },
  { id: 'sp-med', label: 'Cay vừa', desc: 'Chuẩn vị truyền thống ĂnVặtPro', icon: '🌶️🌶️' },
  { id: 'sp-hot', label: 'Cay tê tái', desc: 'Siêu cay bùng nổ vị giác', icon: '🔥🌶️🔥' },
];

// Mức đá cho nước
const ICE_OPTIONS = [
  { id: 'ice-100', label: '100% Đá', desc: 'Mát lạnh sảng khoái chuẩn vị', icon: '🧊🧊' },
  { id: 'ice-50', label: '50% Đá', desc: 'Ít đá, đậm đà béo ngậy (Khuyên dùng)', icon: '🧊' },
  { id: 'ice-0', label: 'Không đá', desc: 'Uống nguyên chất hoặc để tủ lạnh', icon: '🚫' },
];

// Mức đường/ngọt cho nước
const SWEET_OPTIONS = [
  { id: 'sw-100', label: '100% Ngọt', desc: 'Chuẩn công thức quán', icon: '🍯' },
  { id: 'sw-70', label: '70% Ngọt', desc: 'Ngọt thanh vừa phải (Bán chạy)', icon: '✨' },
  { id: 'sw-50', label: '50% Ngọt', desc: 'Ít ngọt, thanh mát nhẹ dịu', icon: '💧' },
  { id: 'sw-0', label: '0% Đường', desc: 'Không ngọt, đậm đà nguyên bản', icon: '🚫' },
];

export default function QuickCustomizeModal() {
  const { customizingProduct, closeQuickCustomize, addToCart } = useApp();

  if (!customizingProduct) return null;

  const product = customizingProduct;

  // Phân loại: MÓN ĂN vs NƯỚC (Setting chia ra 2 cái rõ rệt chuẩn GrabFood)
  const isDrink =
    product.categoryId === 'tra-sua-nuoc' ||
    product.categoryId === 'che-trang-mieng' ||
    product.name?.toLowerCase().includes('trà') ||
    product.name?.toLowerCase().includes('milo') ||
    product.name?.toLowerCase().includes('chè');

  // State tùy chọn MÓN ĂN
  const [selectedSpice, setSelectedSpice] = useState(
    product.defaultSpice || (product.spiceLevels && product.spiceLevels[0]) || 'Cay vừa'
  );
  const [selectedFoodToppings, setSelectedFoodToppings] = useState([]);

  // State tùy chọn NƯỚC
  const [selectedIce, setSelectedIce] = useState('50% Đá');
  const [selectedSweet, setSelectedSweet] = useState('70% Ngọt');
  const [selectedDrinkToppings, setSelectedDrinkToppings] = useState([]);

  // State chung
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Reset form khi đổi sản phẩm
  useEffect(() => {
    setSelectedSpice(
      product.defaultSpice || (product.spiceLevels && product.spiceLevels[0]) || 'Cay vừa'
    );
    setSelectedFoodToppings([]);
    setSelectedIce('50% Đá');
    setSelectedSweet('70% Ngọt');
    setSelectedDrinkToppings([]);
    setNote('');
    setQuantity(1);
  }, [product]);

  // Toggle Topping Món ăn
  const toggleFoodTopping = (top) => {
    if (selectedFoodToppings.some((t) => t.id === top.id)) {
      setSelectedFoodToppings(selectedFoodToppings.filter((t) => t.id !== top.id));
    } else {
      setSelectedFoodToppings([...selectedFoodToppings, top]);
    }
  };

  // Toggle Topping Nước
  const toggleDrinkTopping = (top) => {
    if (selectedDrinkToppings.some((t) => t.id === top.id)) {
      setSelectedDrinkToppings(selectedDrinkToppings.filter((t) => t.id !== top.id));
    } else {
      setSelectedDrinkToppings([...selectedDrinkToppings, top]);
    }
  };

  // Tính tổng tiền topping
  const toppingsTotal = isDrink
    ? selectedDrinkToppings.reduce((sum, t) => sum + t.price, 0)
    : selectedFoodToppings.reduce((sum, t) => sum + t.price, 0);

  const unitPriceWithToppings = product.price + toppingsTotal;
  const grandTotal = unitPriceWithToppings * quantity;

  // Xác nhận thêm vào giỏ hàng
  const handleConfirmAddToCart = () => {
    let optionsText = '';
    if (isDrink) {
      optionsText = `${selectedIce}, ${selectedSweet}`;
      if (selectedDrinkToppings.length > 0) {
        optionsText += ` • Topping: ${selectedDrinkToppings.map((t) => t.name).join(', ')}`;
      }
    } else {
      optionsText = selectedSpice;
      if (selectedFoodToppings.length > 0) {
        optionsText += ` • Topping: ${selectedFoodToppings.map((t) => t.name).join(', ')}`;
      }
    }

    if (note.trim()) {
      optionsText += ` • Ghi chú: ${note.trim()}`;
    }

    addToCart(product, optionsText, quantity, toppingsTotal);
    closeQuickCustomize();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative border border-stone-200">
        {/* Nút Đóng */}
        <button
          onClick={closeQuickCustomize}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-stone-100 flex items-center justify-center text-stone-500 hover:text-stone-900 shadow-sm transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Sản phẩm */}
        <div className="p-5 border-b border-stone-100 flex items-start gap-4 bg-stone-50/50">
          <img
            src={product.image}
            alt={product.name}
            className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-stone-200 shadow-xs"
          />
          <div className="flex-1 pr-6 space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${
                  isDrink
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-orange-100 text-orange-700'
                }`}
              >
                {isDrink ? '🥤 NƯỚC & ĐỒ UỐNG' : '🍜 MÓN ĂN'}
              </span>
              <div className="flex items-center gap-1 text-[11px] text-stone-500 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{product.rating || 4.9}</span>
              </div>
            </div>
            <h3 className="text-sm font-black text-stone-900 leading-snug line-clamp-2">
              {product.name}
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-black text-orange-600">
                {product.price.toLocaleString('vi-VN')}đ
              </span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-stone-400 line-through">
                  {product.originalPrice.toLocaleString('vi-VN')}đ
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Nội dung Tùy chọn GrabFood (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* ============================================================= */}
          {/* TRƯỜNG HỢP 1: SETTING DÀNH CHO MÓN ĂN (GRABFOOD STYLE) */}
          {/* ============================================================= */}
          {!isDrink && (
            <>
              {/* 1. Chọn Cấp Độ Cay (Bắt buộc chọn 1) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-black text-stone-900 uppercase tracking-wide text-xs flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-orange-500" />
                    <span>Chọn Cấp Độ Cay</span>
                  </span>
                  <span className="text-[10px] bg-orange-100 text-orange-800 font-extrabold px-2 py-0.5 rounded-full">
                    Bắt buộc
                  </span>
                </div>

                <div className="space-y-1.5">
                  {SPICE_OPTIONS.map((sp) => {
                    const isSelected = selectedSpice === sp.label;
                    return (
                      <div
                        key={sp.id}
                        onClick={() => setSelectedSpice(sp.label)}
                        className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                          isSelected
                            ? 'bg-orange-50/80 border-orange-500 text-stone-900 shadow-xs'
                            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{sp.icon}</span>
                            <span className={`font-bold ${isSelected ? 'text-orange-600' : ''}`}>
                              {sp.label}
                            </span>
                          </div>
                          <p className="text-[10px] text-stone-400 pl-6">{sp.desc}</p>
                        </div>
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center transition ${
                            isSelected
                              ? 'border-orange-500 bg-orange-500 text-white'
                              : 'border-stone-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Chọn Topping & Gia Vị Ăn Kèm (Tùy chọn nhiều) */}
              <div className="space-y-2.5 pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <span className="font-black text-stone-900 uppercase tracking-wide text-xs flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Topping & Gia Vị Ăn Kèm</span>
                  </span>
                  <span className="text-[10px] text-stone-400 font-bold">Tùy chọn</span>
                </div>

                <div className="space-y-1.5">
                  {FOOD_TOPPINGS.map((top) => {
                    const isChecked = selectedFoodToppings.some((t) => t.id === top.id);
                    return (
                      <div
                        key={top.id}
                        onClick={() => toggleFoodTopping(top)}
                        className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                          isChecked
                            ? 'bg-orange-50/80 border-orange-500 shadow-xs'
                            : 'bg-white border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg">{top.icon}</span>
                          <span className="font-bold text-stone-800">{top.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-black ${
                              top.price === 0 ? 'text-emerald-600' : 'text-orange-600'
                            }`}
                          >
                            {top.price === 0 ? 'Miễn phí' : `+${top.price.toLocaleString('vi-VN')}đ`}
                          </span>
                          <div
                            className={`w-5 h-5 rounded-lg border flex items-center justify-center transition ${
                              isChecked
                                ? 'bg-orange-500 border-orange-500 text-white'
                                : 'border-stone-300 bg-white'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* ============================================================= */}
          {/* TRƯỜNG HỢP 2: SETTING DÀNH CHO NƯỚC (GRABFOOD STYLE) */}
          {/* ============================================================= */}
          {isDrink && (
            <>
              {/* 1. Chọn Mức Đá (Bắt buộc chọn 1) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-black text-stone-900 uppercase tracking-wide text-xs flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-blue-500" />
                    <span>Chọn Mức Đá</span>
                  </span>
                  <span className="text-[10px] bg-blue-100 text-blue-800 font-extrabold px-2 py-0.5 rounded-full">
                    Bắt buộc
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {ICE_OPTIONS.map((ice) => {
                    const isSelected = selectedIce === ice.label;
                    return (
                      <div
                        key={ice.id}
                        onClick={() => setSelectedIce(ice.label)}
                        className={`p-2.5 rounded-2xl border cursor-pointer text-center transition space-y-1 ${
                          isSelected
                            ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs ring-1 ring-blue-500'
                            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <span className="text-base block">{ice.icon}</span>
                        <span className="font-bold text-xs block">{ice.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Chọn Mức Đường / Độ Ngọt (Bắt buộc chọn 1) */}
              <div className="space-y-2.5 pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <span className="font-black text-stone-900 uppercase tracking-wide text-xs flex items-center gap-1.5">
                    <Coffee className="w-4 h-4 text-amber-500" />
                    <span>Chọn Lượng Đường / Ngọt</span>
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-extrabold px-2 py-0.5 rounded-full">
                    Bắt buộc
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SWEET_OPTIONS.map((sw) => {
                    const isSelected = selectedSweet === sw.label;
                    return (
                      <div
                        key={sw.id}
                        onClick={() => setSelectedSweet(sw.label)}
                        className={`p-2.5 rounded-2xl border cursor-pointer text-center transition space-y-1 ${
                          isSelected
                            ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-xs ring-1 ring-amber-500'
                            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <span className="text-base block">{sw.icon}</span>
                        <span className="font-bold text-xs block">{sw.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Chọn Topping Nước (Tùy chọn nhiều) */}
              <div className="space-y-2.5 pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <span className="font-black text-stone-900 uppercase tracking-wide text-xs flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-orange-500" />
                    <span>Thêm Topping Vào Nước</span>
                  </span>
                  <span className="text-[10px] text-stone-400 font-bold">Tùy chọn</span>
                </div>

                <div className="space-y-1.5">
                  {DRINK_TOPPINGS.map((top) => {
                    const isChecked = selectedDrinkToppings.some((t) => t.id === top.id);
                    return (
                      <div
                        key={top.id}
                        onClick={() => toggleDrinkTopping(top)}
                        className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                          isChecked
                            ? 'bg-orange-50/80 border-orange-500 shadow-xs'
                            : 'bg-white border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg">{top.icon}</span>
                          <span className="font-bold text-stone-800">{top.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-black text-orange-600">
                            +{top.price.toLocaleString('vi-VN')}đ
                          </span>
                          <div
                            className={`w-5 h-5 rounded-lg border flex items-center justify-center transition ${
                              isChecked
                                ? 'bg-orange-500 border-orange-500 text-white'
                                : 'border-stone-300 bg-white'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Ghi chú chung cho quán (GrabFood Note) */}
          <div className="space-y-2 pt-2 border-t border-stone-100">
            <span className="font-black text-stone-900 uppercase tracking-wide text-xs block">
              Ghi Chú Cho Quán (Tùy chọn)
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {!isDrink ? (
                <>
                  {['Không rau răm', 'Để riêng sốt', 'Nhiều hành phi', 'Giao gấp'].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setNote((prev) => (prev ? `${prev}, ${chip}` : chip))}
                      className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 rounded-lg text-[10px] font-bold text-stone-600 transition"
                    >
                      +{chip}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  {['Cho 2 ống hút to', 'Đá để riêng', 'Ít ngọt', 'Giao gấp'].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setNote((prev) => (prev ? `${prev}, ${chip}` : chip))}
                      className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 rounded-lg text-[10px] font-bold text-stone-600 transition"
                    >
                      +{chip}
                    </button>
                  ))}
                </>
              )}
            </div>
            <input
              type="text"
              placeholder={
                isDrink
                  ? 'Ví dụ: Cho 2 ống hút, mang về để riêng đá...'
                  : 'Ví dụ: Không lấy tương ớt, để riêng sốt bơ...'
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 text-xs font-medium outline-none focus:bg-white focus:border-orange-500 transition"
            />
          </div>
        </div>

        {/* Footer / Thanh nút thêm vào giỏ hàng chuẩn GrabFood */}
        <div className="p-4 border-t border-stone-200 bg-white flex items-center justify-between gap-3 shadow-lg">
          {/* Bộ tăng giảm số lượng */}
          <div className="flex items-center bg-stone-100 rounded-2xl p-1 border border-stone-200">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="w-8 h-8 rounded-xl bg-white hover:bg-stone-50 flex items-center justify-center text-stone-700 disabled:opacity-40 transition shadow-2xs"
            >
              <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
            <span className="w-8 text-center font-black text-xs text-stone-900">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
              disabled={quantity >= (product.stock || 99)}
              className="w-8 h-8 rounded-xl bg-white hover:bg-stone-50 flex items-center justify-center text-stone-700 disabled:opacity-40 transition shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>

          {/* Nút Thêm vào giỏ hàng CTA */}
          <button
            onClick={handleConfirmAddToCart}
            className="flex-1 py-3 px-5 bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white rounded-2xl font-black text-xs transition flex items-center justify-between shadow-md shadow-orange-500/20"
          >
            <span className="flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4" />
              <span>Thêm Vào Giỏ Hàng</span>
            </span>
            <span className="text-sm font-black tracking-tight">
              {grandTotal.toLocaleString('vi-VN')}đ
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
