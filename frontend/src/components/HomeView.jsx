import React from 'react';
import { useApp } from '../context/AppContext';
import HeroBanner from './HeroBanner';
import CategoryNav from './CategoryNav';
import ProductCard from './ProductCard';
import {
  Flame,
  Sparkles,
  ArrowRight,
  TrendingUp,
  PackageCheck,
  Star,
  Quote,
  ShieldCheck,
} from 'lucide-react';

export default function HomeView({
  selectedCategory,
  setSelectedCategory,
  onViewAllMenu,
}) {
  const { products, reviews } = useApp();

  const newArrivalProducts = products.filter((p) => p.isNew);
  const flashSaleProducts = products.filter((p) => p.isFlashSale).slice(0, 4);
  const bestSellerProducts = products.filter((p) => p.isBestSeller).slice(0, 4);
  const comboProducts = products.filter((p) => p.categoryId === 'combo').slice(0, 2);
  const regularSnacks = products.filter((p) => p.categoryId === 'banh-trang' || p.categoryId === 'do-chien').slice(0, 4);

  return (
    <div className="space-y-6">
      {/* 1. Hero Promotional Banner */}
      <HeroBanner />

      {/* 2. Category Quick Navigation Strip */}
      <CategoryNav
        selectedCategory={selectedCategory}
        onSelectCategory={(catId) => {
          setSelectedCategory(catId);
          onViewAllMenu();
        }}
      />

      {/* 2.5 New Arrivals Showcase Section */}
      {newArrivalProducts.length > 0 && (
        <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-2xs">
                <Sparkles className="w-5 h-5 fill-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900 tracking-tight">
                    Món Mới Ra Lò - Thực Đơn Mới
                  </h2>
                  <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-semibold px-2 py-0.5 rounded">
                    MỚI CẬP NHẬT
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Các món ăn vặt mới nhất vừa được bổ sung vào thực đơn quán
                </p>
              </div>
            </div>

            <button
              onClick={onViewAllMenu}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 transition"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {newArrivalProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 3. Flash Sale Section */}
      <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-red-600 text-white flex items-center justify-center shadow-2xs">
              <Flame className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  Khuyến Mãi Đặc Biệt - Giảm Đến 50%
                </h2>
                <span className="bg-red-100 text-red-700 border border-red-200 text-[10px] font-semibold px-2 py-0.5 rounded">
                  HÔM NAY
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Ưu đãi tự động áp dụng trực tiếp tại giỏ hàng cho sinh viên
              </p>
            </div>
          </div>

          <button
            onClick={onViewAllMenu}
            className="text-xs font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1 transition"
          >
            <span>Xem tất cả ưu đãi</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {flashSaleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Best Sellers Section */}
      <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-orange-600 text-white flex items-center justify-center shadow-2xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Món Bán Chạy Nhất (Hot Seller)
              </h2>
              <p className="text-xs text-slate-500">
                Được nhiều bạn sinh viên lựa chọn và đánh giá tích cực
              </p>
            </div>
          </div>

          <button
            onClick={onViewAllMenu}
            className="text-xs font-semibold text-orange-600 hover:underline flex items-center gap-1"
          >
            <span>Xem thêm</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {bestSellerProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. Special Combo Banner Section */}
      <section className="bg-slate-900 text-white p-4 sm:p-6 rounded-xl shadow-sm space-y-5 overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="bg-orange-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              DÀNH CHO BẠN BÈ & HỌC NHÓM
            </span>
            <h2 className="text-xl sm:text-2xl font-bold mt-2">
              Combo Ăn Vặt Siêu Tiết Kiệm (2 - 3 Người)
            </h2>
            <p className="text-slate-300 text-xs mt-1">
              Tiết kiệm đến 40.000đ khi gọi combo món chiên, bánh tráng kèm trà sữa
            </p>
          </div>

          <button
            onClick={onViewAllMenu}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs rounded-lg shadow-xs transition flex items-center gap-1.5"
          >
            <span>Xem Tất Cả Combo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {comboProducts.map((product) => (
            <div
              key={product.id}
              className="bg-slate-800 p-3.5 rounded-lg border border-slate-700 flex items-center gap-3.5 hover:bg-slate-750 transition min-w-0 overflow-hidden"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-20 h-20 rounded-lg object-cover border border-slate-600 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[10px] bg-red-600 text-white font-bold px-1.5 py-0.5 rounded">
                  Tiết kiệm {product.discountPercent}%
                </span>
                <h3 className="font-bold text-sm text-white truncate mt-1">
                  {product.name}
                </h3>
                <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">
                  {product.description}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-base font-bold text-amber-300">
                    {product.price.toLocaleString('vi-VN')}đ
                  </span>
                  <button
                    onClick={onViewAllMenu}
                    className="text-xs font-semibold text-orange-400 hover:text-orange-300 flex items-center gap-0.5"
                  >
                    <span>Chi tiết</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Traditional Snacks Grid */}
      <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Bánh Tráng & Đồ Chiên Ăn Vặt
            </h2>
            <p className="text-xs text-slate-500">
              Đậm đà hương vị truyền thống, giá học sinh sinh viên
            </p>
          </div>

          <button
            onClick={onViewAllMenu}
            className="text-xs font-semibold text-orange-600 hover:underline flex items-center gap-1"
          >
            <span>Xem thực đơn đầy đủ</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {regularSnacks.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 7. Real Customer Reviews Wall */}
      <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
        <div className="text-center max-w-md mx-auto space-y-1">
          <div className="inline-flex items-center gap-1.5 bg-orange-100 text-orange-800 text-[10px] font-bold px-2.5 py-0.5 rounded border border-orange-200">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>ĐÁNH GIÁ THỰC TẾ</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Phản Hồi Từ Khách Hàng
          </h2>
          <p className="text-xs text-slate-500">
            Nhận xét chân thực từ người dùng đã trải nghiệm hệ thống và đặt món
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3.5 pt-1">
          {reviews.slice(0, 3).map((rev) => (
            <div
              key={rev.id}
              className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-[10px] text-slate-400">{rev.date}</span>
                </div>
                <p className="text-slate-700 text-xs italic leading-relaxed">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">{rev.userName}</span>
                <span className="text-[10px] bg-orange-100 text-orange-800 font-medium px-1.5 py-0.5 rounded">
                  {rev.spiceLevel}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
