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
  Cake,
  IceCream,
  CheckCircle2,
} from 'lucide-react';
import {
  ICE_LEVELS,
  SWEET_LEVELS,
  ICE_OPTIONS,
  SWEET_OPTIONS,
  DESSERT_ICE_OPTIONS,
  DESSERT_SWEET_OPTIONS,
  FLAN_SAUCE_OPTIONS,
  SPICE_LEVELS,
} from '../data/mockData';

// Dữ liệu topping cho MÓN ĂN (Tham khảo GrabFood)
const FOOD_TOPPINGS = [
  { id: 'top-bo', name: 'Sốt Bơ Trứng Muối Độc Quyền', price: 5000, icon: '🧈' },
  { id: 'top-topmo', name: 'Tóp Mỡ Da Heo Chiên Giòn', price: 5000, icon: '🥓' },
  { id: 'top-hanhphi', name: 'Hành Phi Vàng Giòn Rụm', price: 3000, icon: '🧅' },
  { id: 'top-khobo', name: 'Khô Bò Đen Cháy Tỏi Xé Sợi', price: 10000, icon: '🥩' },
  { id: 'top-trungcut', name: 'Trứng Cút Lòng Đào (2 quả)', price: 5000, icon: '🥚' },
  { id: 'top-tuongot', name: 'Tương Ớt & Nước Chấm Thêm', price: 0, icon: '🥢' },
];

// Dữ liệu topping cho NƯỚC & ĐỒ UỐNG / CHÈ (Tham khảo GrabFood)
const DRINK_TOPPINGS = [
  { id: 'top-tranchau', name: 'Trân Châu Hoàng Kim Đường Đen', price: 5000, icon: '🧋' },
  { id: 'top-kemcheese', name: 'Kem Cheese Macchiato Béo Mặn', price: 10000, icon: '🧀' },
  { id: 'top-thachdua', name: 'Thạch Cùi Dừa Non Giòn Sần Sật', price: 5000, icon: '🥥' },
  { id: 'top-pudding', name: 'Thạch Pudding Trứng Béo Mịn', price: 6000, icon: '🍮' },
  { id: 'top-khucbach', name: 'Khúc Bạch Phô Mai Cắn Ngập Răng', price: 8000, icon: '🧊' },
];

export default function QuickCustomizeModal() {
  const { customizingProduct, closeQuickCustomize, addToCart, getProductPromoPrice } = useApp();
  if (!customizingProduct) return null;
  return (
    <QuickCustomizeModalInner
      product={customizingProduct}
      closeQuickCustomize={closeQuickCustomize}
      addToCart={addToCart}
      getProductPromoPrice={getProductPromoPrice}
    />
  );
}

function QuickCustomizeModalInner({
  product,
  closeQuickCustomize,
  addToCart,
  getProductPromoPrice,
}) {
  const promoInfo = getProductPromoPrice(product);

  // Phân loại nhóm món ăn chuẩn xác và đồng bộ 100% với ProductDetailView & ProductCard
  const isDrink =
    product.categoryId === 'tra-sua-nuoc' ||
    ((product.name?.toLowerCase().includes('trà') || product.name?.toLowerCase().includes('milo')) &&
      !product.name?.toLowerCase().includes('combo'));

  const isCheSoup =
    product.categoryId === 'che-trang-mieng' &&
    (product.name?.toLowerCase().includes('chè') || product.name?.toLowerCase().includes('dầm')) &&
    !product.name?.toLowerCase().includes('bánh');

  const isFlanOrCake =
    product.id === 'CH-03' ||
    product.name?.toLowerCase().includes('flan') ||
    (product.categoryId === 'che-trang-mieng' && product.name?.toLowerCase().includes('bánh'));

  const isNonSpicySnack =
    !isDrink &&
    !isCheSoup &&
    !isFlanOrCake &&
    (!product.spiceLevels ||
      product.spiceLevels.length === 0 ||
      (product.spiceLevels.length === 1 && product.spiceLevels[0] === 'Không cay'));

  const isFixedSpiceSnack =
    !isDrink &&
    !isCheSoup &&
    !isFlanOrCake &&
    !isNonSpicySnack &&
    product.spiceLevels &&
    product.spiceLevels.length === 1;

  const isSelectableSpiceSnack =
    !isDrink &&
    !isCheSoup &&
    !isFlanOrCake &&
    !isNonSpicySnack &&
    !isFixedSpiceSnack;

  // State tùy chọn MÓN ĂN CAY
  const [selectedSpice, setSelectedSpice] = useState(
    product.defaultSpice || (product.spiceLevels && product.spiceLevels[0]) || 'Cay vừa'
  );
  const [selectedFoodToppings, setSelectedFoodToppings] = useState([]);

  // State tùy chọn NƯỚC (Trà sữa / Milo / Trà)
  const [selectedIce, setSelectedIce] = useState('50% Đá');
  const [selectedSweet, setSelectedSweet] = useState('70% Ngọt');

  // State tùy chọn CHÈ TRÁNG MIỆNG (Chè Khúc Bạch / Chè Dừa Dầm)
  const [selectedDessertIce, setSelectedDessertIce] = useState('Ăn kèm đá chung');
  const [selectedDessertSweet, setSelectedDessertSweet] = useState('Ngọt vừa phải');

  // State tùy chọn BÁNH FLAN (Không có đá, không cay)
  const [selectedBakerySauce, setSelectedBakerySauce] = useState('Cốt dừa & Cà phê phin');

  // State topping cho nước / chè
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
    setSelectedDessertIce('Ăn kèm đá chung');
    setSelectedDessertSweet('Ngọt vừa phải');
    setSelectedBakerySauce('Cốt dừa & Cà phê phin');
    setSelectedDrinkToppings([]);
    setNote('');
    setQuantity(1);
  }, [product]);

  // Lắng nghe phím Escape để đóng modal nhanh
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeQuickCustomize();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Toggle Topping Món ăn
  const toggleFoodTopping = (top) => {
    if (selectedFoodToppings.some((t) => t.id === top.id)) {
      setSelectedFoodToppings(selectedFoodToppings.filter((t) => t.id !== top.id));
    } else {
      setSelectedFoodToppings([...selectedFoodToppings, top]);
    }
  };

  // Toggle Topping Nước / Chè
  const toggleDrinkTopping = (top) => {
    if (selectedDrinkToppings.some((t) => t.id === top.id)) {
      setSelectedDrinkToppings(selectedDrinkToppings.filter((t) => t.id !== top.id));
    } else {
      setSelectedDrinkToppings([...selectedDrinkToppings, top]);
    }
  };

  // Tính tổng tiền topping
  const toppingsTotal = (isDrink || isCheSoup)
    ? selectedDrinkToppings.reduce((sum, t) => sum + t.price, 0)
    : isFlanOrCake
    ? 0
    : selectedFoodToppings.reduce((sum, t) => sum + t.price, 0);

  const unitPriceWithToppings = promoInfo.effectivePrice + toppingsTotal;
  const grandTotal = unitPriceWithToppings * quantity;

  // Xác nhận thêm vào giỏ hàng
  const handleConfirmAddToCart = () => {
    let optionsText = '';
    if (isDrink) {
      optionsText = `${selectedIce}, ${selectedSweet}`;
      if (selectedDrinkToppings.length > 0) {
        optionsText += ` • Topping: ${selectedDrinkToppings.map((t) => t.name).join(', ')}`;
      }
    } else if (isCheSoup) {
      optionsText = `${selectedDessertIce}, ${selectedDessertSweet}`;
      if (selectedDrinkToppings.length > 0) {
        optionsText += ` • Topping: ${selectedDrinkToppings.map((t) => t.name).join(', ')}`;
      }
    } else if (isFlanOrCake) {
      optionsText = `${selectedBakerySauce}, ${selectedDessertSweet}`;
    } else if (isNonSpicySnack) {
      optionsText = 'Tiêu chuẩn (Không cay)';
      if (selectedFoodToppings.length > 0) {
        optionsText += ` • Topping: ${selectedFoodToppings.map((t) => t.name).join(', ')}`;
      }
    } else if (isFixedSpiceSnack) {
      optionsText = `Chuẩn vị (${product.spiceLevels?.[0] || 'Cay đặc trưng'})`;
      if (selectedFoodToppings.length > 0) {
        optionsText += ` • Topping: ${selectedFoodToppings.map((t) => t.name).join(', ')}`;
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

  // Danh sách cấp độ cay chỉ lấy các cấp độ có trong sản phẩm
  const availableSpiceOptions = SPICE_LEVELS.filter((sp) =>
    product.spiceLevels ? product.spiceLevels.includes(sp.label) : true
  );

  return (
    <div
      onClick={closeQuickCustomize}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-150 overscroll-contain"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-lg w-full h-[88vh] max-h-[680px] flex flex-col overflow-hidden shadow-2xl relative border border-slate-200"
      >
        {/* Nút Đóng */}
        <button
          onClick={closeQuickCustomize}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-stone-100 flex items-center justify-center text-stone-500 hover:text-stone-900 shadow-sm transition cursor-pointer"
          title="Đóng (Esc)"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Sản phẩm */}
        <div className="p-5 border-b border-stone-100 flex items-start gap-4 bg-stone-50/50 shrink-0">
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
                    : isCheSoup
                    ? 'bg-pink-100 text-pink-700'
                    : isFlanOrCake
                    ? 'bg-amber-100 text-amber-800'
                    : isNonSpicySnack
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-orange-100 text-orange-700'
                }`}
              >
                {isDrink
                  ? '🥤 NƯỚC & ĐỒ UỐNG'
                  : isCheSoup
                  ? '🍧 CHÈ TRÁNG MIỆNG'
                  : isFlanOrCake
                  ? '🍮 BÁNH FLAN & TRÁNG MIỆNG'
                  : isNonSpicySnack
                  ? '🧀 MÓN ĂN KHÔNG CAY'
                  : isFixedSpiceSnack
                  ? '🔥 CAY ĐẶC TRƯNG'
                  : '🍜 MÓN ĂN VẶT'}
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

        {/* Nội dung Tùy chọn GrabFood (Scrollable - min-h-0 để flexbox cuộn mượt mà) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5 text-xs overscroll-contain">
          {/* ============================================================= */}
          {/* TRƯỜNG HỢP 1: MÓN ĂN VẶT CÓ NHIỀU CẤP ĐỘ CAY */}
          {/* ============================================================= */}
          {isSelectableSpiceSnack && (
            <>
              {/* Chọn Cấp Độ Cay */}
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
                  {availableSpiceOptions.map((sp) => {
                    const isSelected = selectedSpice === sp.label;
                    return (
                      <div
                        key={sp.id}
                        onClick={() => setSelectedSpice(sp.label)}
                        className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                          isSelected
                            ? 'bg-orange-50/80 border-orange-500 text-stone-900 shadow-xs ring-1 ring-orange-500'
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

              {/* Topping & Gia Vị Ăn Kèm */}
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
          {/* TRƯỜNG HỢP 2: MÓN CÓ CẤP ĐỘ CAY CỐ ĐỊNH (VD: COMBO SIÊU CAY) */}
          {/* ============================================================= */}
          {isFixedSpiceSnack && (
            <>
              {/* Banner Vị Cay Chuẩn Vị */}
              <div className="p-4 bg-orange-50/90 rounded-2xl border border-orange-200 flex items-start gap-3.5 shadow-2xs">
                <div className="w-10 h-10 rounded-2xl bg-orange-500 text-white flex items-center justify-center shrink-0 text-xl shadow-xs">
                  🔥
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-orange-900 uppercase">
                      Cấp độ cay chuẩn vị: {product.spiceLevels?.[0] || 'Cay đặc trưng'}
                    </span>
                    <span className="bg-orange-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                      Đặc trưng
                    </span>
                  </div>
                  <p className="text-xs text-orange-800/90 leading-relaxed">
                    Món ăn được chế biến theo công thức cay đặc trưng <strong>{product.spiceLevels?.[0]}</strong>, gia vị thấm đẫm mang lại hương vị thơm ngon trọn vẹn.
                  </p>
                </div>
              </div>

              {/* Topping Món Ăn Kèm */}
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
          {/* TRƯỜNG HỢP 3: MÓN ĂN VẶT HOÀN TOÀN KHÔNG CAY (VD: PHÔ MAI QUE) */}
          {/* ============================================================= */}
          {isNonSpicySnack && (
            <>
              {/* Banner Món Ăn Không Cay */}
              <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200/80 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 text-xl shadow-xs">
                  🧀
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-amber-900 uppercase">Món ăn không cay</span>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full">
                      Mọi lứa tuổi
                    </span>
                  </div>
                  <p className="text-xs text-amber-800/85 leading-relaxed">
                    Món ăn béo giòn thơm ngon chuẩn vị, hoàn toàn không cay, thích hợp cho cả trẻ nhỏ và thực khách không ăn cay.
                  </p>
                </div>
              </div>

              {/* Topping & Nước Chấm Thêm */}
              <div className="space-y-2.5 pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <span className="font-black text-stone-900 uppercase tracking-wide text-xs flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Topping & Sốt Chấm Thêm</span>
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
          {/* TRƯỜNG HỢP 4: BÁNH FLAN / TRÁNG MIỆNG (TUYỆT ĐỐI KHÔNG CÓ ĐÁ, KHÔNG CAY) */}
          {/* ============================================================= */}
          {isFlanOrCake && (
            <>
              {/* Chọn Sốt Bánh Flan */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-black text-stone-900 uppercase tracking-wide text-xs flex items-center gap-1.5">
                    <Cake className="w-4 h-4 text-amber-600" />
                    <span>Chọn Sốt & Nước Cốt Ăn Kèm</span>
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-extrabold px-2 py-0.5 rounded-full">
                    Bắt buộc
                  </span>
                </div>

                <div className="space-y-1.5">
                  {FLAN_SAUCE_OPTIONS.map((opt) => {
                    const isSelected = selectedBakerySauce === opt.label;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => setSelectedBakerySauce(opt.label)}
                        className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                          isSelected
                            ? 'bg-amber-50/80 border-amber-500 text-stone-900 shadow-xs ring-1 ring-amber-500'
                            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{opt.icon}</span>
                            <span className={`font-bold ${isSelected ? 'text-amber-800' : ''}`}>
                              {opt.label}
                            </span>
                          </div>
                          <p className="text-[10px] text-stone-400 pl-6">{opt.desc}</p>
                        </div>
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center transition ${
                            isSelected
                              ? 'border-amber-500 bg-amber-500 text-white'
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

              {/* Chọn Độ Ngọt Bánh */}
              <div className="space-y-2.5 pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <span className="font-black text-stone-900 uppercase tracking-wide text-xs flex items-center gap-1.5">
                    <span>🍃</span>
                    <span>Độ Ngọt Bánh Flan</span>
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-extrabold px-2 py-0.5 rounded-full">
                    Bắt buộc
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {DESSERT_SWEET_OPTIONS.map((opt) => {
                    const isSelected = selectedDessertSweet === opt.label;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => setSelectedDessertSweet(opt.label)}
                        className={`p-2.5 rounded-2xl border cursor-pointer text-center transition space-y-1 ${
                          isSelected
                            ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-xs ring-1 ring-amber-500'
                            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <span className="text-base block">{opt.icon}</span>
                        <span className="font-bold text-xs block">{opt.label}</span>
                        <span className="text-[10px] text-stone-400 block">{opt.desc}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* ============================================================= */}
          {/* TRƯỜNG HỢP 5: CHÈ TRÁNG MIỆNG (CHÈ KHÚC BẠCH, CHÈ DỪA DẦM) */}
          {/* ============================================================= */}
          {isCheSoup && (
            <>
              {/* Chọn Cách Dùng Đá */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-black text-stone-900 uppercase tracking-wide text-xs flex items-center gap-1.5">
                    <IceCream className="w-4 h-4 text-pink-500" />
                    <span>Cách Dùng Đá Món Chè</span>
                  </span>
                  <span className="text-[10px] bg-pink-100 text-pink-800 font-extrabold px-2 py-0.5 rounded-full">
                    Bắt buộc
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {DESSERT_ICE_OPTIONS.map((opt) => {
                    const isSelected = selectedDessertIce === opt.label;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => setSelectedDessertIce(opt.label)}
                        className={`p-2.5 rounded-2xl border cursor-pointer text-center transition space-y-1 ${
                          isSelected
                            ? 'bg-pink-50 border-pink-500 text-pink-900 shadow-xs ring-1 ring-pink-500'
                            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <span className="text-base block">{opt.icon}</span>
                        <span className="font-bold text-xs block">{opt.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Chọn Độ Ngọt Chè */}
              <div className="space-y-2.5 pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <span className="font-black text-stone-900 uppercase tracking-wide text-xs flex items-center gap-1.5">
                    <span>🍃</span>
                    <span>Độ Ngọt Món Chè</span>
                  </span>
                  <span className="text-[10px] bg-pink-100 text-pink-800 font-extrabold px-2 py-0.5 rounded-full">
                    Bắt buộc
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {DESSERT_SWEET_OPTIONS.map((opt) => {
                    const isSelected = selectedDessertSweet === opt.label;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => setSelectedDessertSweet(opt.label)}
                        className={`p-2.5 rounded-2xl border cursor-pointer text-center transition space-y-1 ${
                          isSelected
                            ? 'bg-pink-50 border-pink-500 text-pink-900 shadow-xs ring-1 ring-pink-500'
                            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <span className="text-base block">{opt.icon}</span>
                        <span className="font-bold text-xs block">{opt.label}</span>
                        <span className="text-[10px] text-stone-400 block">{opt.desc}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Thêm Topping Chè */}
              <div className="space-y-2.5 pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <span className="font-black text-stone-900 uppercase tracking-wide text-xs flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-pink-500" />
                    <span>Topping Thêm Cho Chè</span>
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
                            ? 'bg-pink-50/80 border-pink-500 shadow-xs'
                            : 'bg-white border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg">{top.icon}</span>
                          <span className="font-bold text-stone-800">{top.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-black text-pink-600">
                            +{top.price.toLocaleString('vi-VN')}đ
                          </span>
                          <div
                            className={`w-5 h-5 rounded-lg border flex items-center justify-center transition ${
                              isChecked
                                ? 'bg-pink-500 border-pink-500 text-white'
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
          {/* TRƯỜNG HỢP 6: NƯỚC & TRÀ SỮA (MỨC ĐÁ, ĐỘ ĐƯỜNG, TOPPING) */}
          {/* ============================================================= */}
          {isDrink && (
            <>
              {/* Chọn Mức Đá */}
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
                  {ICE_LEVELS.map((ice) => {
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

              {/* Chọn Mức Đường / Độ Ngọt */}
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
                  {SWEET_LEVELS.map((sw) => {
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

              {/* Chọn Topping Nước */}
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
              {isDrink ? (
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
              ) : isCheSoup ? (
                <>
                  {['Đá để riêng', 'Ít ngọt', 'Nhiều nước cốt dừa', 'Giao gấp'].map((chip) => (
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
              ) : isFlanOrCake ? (
                <>
                  {['Nhiều cà phê phin', 'Nhiều cốt dừa', 'Không đắng', 'Giao gấp'].map((chip) => (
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
              )}
            </div>
            <input
              type="text"
              placeholder={
                isDrink
                  ? 'Ví dụ: Cho 2 ống hút, mang về để riêng đá...'
                  : isCheSoup
                  ? 'Ví dụ: Đá để riêng mang về tủ lạnh...'
                  : isFlanOrCake
                  ? 'Ví dụ: Cho nhiều cà phê phin đậm đà...'
                  : 'Ví dụ: Không lấy tương ớt, để riêng sốt bơ...'
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 text-xs font-medium outline-none focus:bg-white focus:border-orange-500 transition"
            />
          </div>
        </div>

        {/* Footer / Thanh nút thêm vào giỏ hàng chuẩn GrabFood */}
        <div className="p-4 border-t border-stone-200 bg-white flex items-center justify-between gap-3 shadow-lg shrink-0">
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
