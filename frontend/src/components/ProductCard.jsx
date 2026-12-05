import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Star,
  Plus,
  Flame,
  Eye,
  ShoppingBag,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';

export default function ProductCard({ product }) {
  const { addToCart, viewProductDetail, openQuickCustomize, getProductPromoPrice } = useApp();
  const promoInfo = getProductPromoPrice(product);
  const displayPrice = promoInfo.effectivePrice;
  const strikePrice = promoInfo.activePromo
    ? Math.max(product.price, product.originalPrice || 0)
    : product.originalPrice;

  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock <= 0;

  // Phân loại nhóm món ăn chuẩn xác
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

  const handleCardClick = () => {
    viewProductDetail(product);
  };

  return (
    <div
      id={`product-card-${product.id}`}
      data-product-id={product.id}
      onClick={handleCardClick}
      className="bg-white rounded-xl border border-slate-200 shadow-2xs hover:shadow-md hover:border-orange-400 transition-all duration-300 flex flex-col overflow-hidden group scroll-mt-24 cursor-pointer"
    >
      {/* Image Container */}
      <div
        onClick={() => viewProductDetail(product)}
        className="relative aspect-square w-full overflow-hidden bg-slate-100 cursor-pointer"
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
          {promoInfo.activePromo && (
            <span className="bg-gradient-to-r from-fuchsia-600 to-rose-600 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow-2xs flex items-center gap-0.5">
              <Flame className="w-3 h-3 fill-white" />{' '}
              {promoInfo.activePromo.bannerTag ||
                `CTKM -${promoInfo.activePromo.discountValue}${
                  promoInfo.activePromo.discountType === 'fixed' ? 'đ' : '%'
                }`}
            </span>
          )}
          {product.isNew && (
            <span className="bg-emerald-600 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow-2xs flex items-center gap-0.5">
              <Sparkles className="w-3 h-3 fill-white" /> MÓN MỚI
            </span>
          )}
          {product.discountPercent > 0 && (
            <span className="bg-red-600 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow-2xs">
              -{product.discountPercent}%
            </span>
          )}
          {product.isFlashSale && (
            <span className="bg-amber-600 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow-2xs flex items-center gap-0.5">
              <Flame className="w-3 h-3 fill-white" /> FLASH SALE
            </span>
          )}
          {product.isBestSeller && !product.isFlashSale && !product.isNew && (
            <span className="bg-orange-600 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow-2xs flex items-center gap-0.5">
              <Sparkles className="w-3 h-3" /> BÁN CHẠY
            </span>
          )}
        </div>

        {/* Category-specific indicator tag */}
        <div className="absolute top-2 right-2 bg-slate-900/80 text-white px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 shadow-2xs">
          {isDrink ? (
            <>
              <span>🧋</span>
              <span>Đá & Đường</span>
            </>
          ) : isCheSoup ? (
            <>
              <span>🍧</span>
              <span>Đá & Ngọt</span>
            </>
          ) : isFlanOrCake ? (
            <>
              <span>🍮</span>
              <span>Sốt & Vị ngọt</span>
            </>
          ) : isNonSpicySnack ? (
            <>
              <span>🧀</span>
              <span>Không cay</span>
            </>
          ) : isFixedSpiceSnack ? (
            <>
              <span>🔥</span>
              <span>{product.spiceLevels[0]}</span>
            </>
          ) : (
            <>
              <span>🌶️</span>
              <span>{product.defaultSpice || 'Cay vừa'}</span>
            </>
          )}
        </div>

        {/* Quick View Button on Hover */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            viewProductDetail(product);
          }}
          className="absolute inset-0 m-auto w-9 h-9 bg-white/95 text-slate-800 rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition duration-200 hover:scale-105"
          title="Xem chi tiết món"
        >
          <Eye className="w-4 h-4 text-orange-600" />
        </button>

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-slate-900/75 flex items-center justify-center text-white font-bold text-xs">
            TẠM HẾT HÀNG
          </div>
        )}
      </div>

      {/* Body Information */}
      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="font-semibold text-orange-600">{product.categoryName}</span>
            <div className="flex items-center gap-1 text-slate-500">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="font-bold text-slate-700">{product.rating}</span>
              <span>({product.reviewCount})</span>
            </div>
          </div>

          <h3
            onClick={() => viewProductDetail(product)}
            className="text-sm font-bold text-slate-800 line-clamp-2 hover:text-orange-600 transition cursor-pointer leading-snug mb-1"
          >
            {product.name}
          </h3>

          <p className="text-xs text-slate-500 line-clamp-1 mb-2">
            {product.description}
          </p>

          {/* Stock Warning Badge */}
          {isLowStock && (
            <div className="mb-2 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              <AlertTriangle className="w-3 h-3 text-amber-600" />
              <span>Chỉ còn {product.stock} phần!</span>
            </div>
          )}
        </div>

        {/* Bottom Price & Add to Cart Action */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between mt-auto">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold text-orange-600">
                {displayPrice.toLocaleString('vi-VN')}đ
              </span>
              {strikePrice > displayPrice && (
                <span className="text-xs text-slate-400 line-through">
                  {strikePrice.toLocaleString('vi-VN')}đ
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">
              Đã bán {product.soldCount.toLocaleString('vi-VN')}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              if (isOutOfStock) return;
              openQuickCustomize(product);
            }}
            disabled={isOutOfStock}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition shadow-2xs ${
              isOutOfStock
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-orange-600 hover:bg-orange-700 text-white'
            }`}
            title="Thêm vào giỏ hàng (Tùy chọn Món ăn / Nước)"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
}
