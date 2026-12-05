import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';
import ProductCard from './ProductCard';
import {
  buildAst,
  evalAstOnRecord,
  hasStructuredQuery,
  PRODUCT_EXPRESSION_FIELDS,
  buildExpressionFromRules,
} from '../utils/searchExpression';
import {
  SlidersHorizontal,
  Flame,
  Search,
  RotateCcw,
  Sparkles,
  ArrowUpDown,
  Filter,
  Code2,
  Plus,
  Trash2,
} from 'lucide-react';

const MENU_ADV_FIELDS = [
  { key: 'gia', label: 'Giá bán (đ)', type: 'number' },
  { key: 'danh_gia', label: 'Đánh giá (★)', type: 'number' },
  { key: 'khuyen_mai', label: 'Giảm giá (%)', type: 'number' },
  { key: 'ton_kho', label: 'Tồn kho', type: 'number' },
  { key: 'daban', label: 'Đã bán', type: 'number' },
  { key: 'ten', label: 'Tên món', type: 'string' },
  { key: 'danhmuc', label: 'Danh mục', type: 'string' },
];

export default function MenuView({ searchKeyword, setSearchKeyword, selectedCategory, setSelectedCategory }) {
  const { products, getProductPromoPrice } = useApp();

  // Additional filter states
  const [priceRange, setPriceRange] = useState('all'); // 'all' | 'under30' | '30to50' | '50to100' | 'above100'
  const [selectedSpice, setSelectedSpice] = useState('all');
  const [sortBy, setSortBy] = useState('popular'); // 'popular' | 'priceAsc' | 'priceDesc' | 'rating'
  const [onlySale, setOnlySale] = useState(false);
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  // Advanced Boolean + Comparison Expression Search (AND / OR / < / > / <= / >=)
  const [showAdvSearch, setShowAdvSearch] = useState(false);
  const [advExpr, setAdvExpr] = useState('');
  const [advRules, setAdvRules] = useState([
    { id: 1, logic: 'AND', field: 'gia', fieldType: 'number', operator: '<=', value: '45000' },
    { id: 2, logic: 'AND', field: 'danh_gia', fieldType: 'number', operator: '>=', value: '4.6' },
  ]);

  const activeExpression = advExpr.trim()
    ? advExpr.trim()
    : hasStructuredQuery(searchKeyword)
    ? searchKeyword.trim()
    : '';

  const parsedExpr = useMemo(() => {
    if (!activeExpression) return { ast: null, error: '' };
    try {
      return { ast: buildAst(activeExpression, PRODUCT_EXPRESSION_FIELDS), error: '' };
    } catch (err) {
      return { ast: null, error: err.message };
    }
  }, [activeExpression]);

  const syncRulesToExpr = (nextRules) => {
    setAdvRules(nextRules);
    setAdvExpr(buildExpressionFromRules(nextRules));
  };

  const handleAddRule = () => {
    const next = [
      ...advRules,
      { id: Date.now(), logic: 'OR', field: 'khuyen_mai', fieldType: 'number', operator: '>=', value: '15' },
    ];
    syncRulesToExpr(next);
  };

  const handleUpdateRule = (id, patch) => {
    const next = advRules.map((r) => {
      if (r.id !== id) return r;
      const merged = { ...r, ...patch };
      if (patch.field) {
        const def = MENU_ADV_FIELDS.find((f) => f.key === patch.field);
        merged.fieldType = def?.type || 'string';
        if (merged.fieldType === 'string' && !['=', '!=', 'LIKE'].includes(merged.operator)) {
          merged.operator = 'LIKE';
        }
      }
      return merged;
    });
    syncRulesToExpr(next);
  };

  const handleRemoveRule = (id) => {
    const next = advRules.filter((r) => r.id !== id);
    syncRulesToExpr(next);
  };

  // Filtered & Sorted products computation
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const effectivePrice = getProductPromoPrice(p).effectivePrice;

      // 1. Keyword or Structured Expression Search (AND / OR / < / > / <= / >=)
      if (activeExpression) {
        if (parsedExpr.ast) {
          const matchesExpr = evalAstOnRecord(parsedExpr.ast, { ...p, price: effectivePrice });
          if (!matchesExpr) return false;
        }
      } else if (searchKeyword.trim()) {
        const q = searchKeyword.toLowerCase();
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.ingredients && p.ingredients.toLowerCase().includes(q));
        if (!matches) return false;
      }

      // 2. Category
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) {
        return false;
      }

      // 3. Price range
      if (priceRange === 'under30' && effectivePrice >= 30000) return false;
      if (priceRange === '30to50' && (effectivePrice < 30000 || effectivePrice > 50000)) return false;
      if (priceRange === '50to100' && (effectivePrice < 50000 || effectivePrice > 100000)) return false;
      if (priceRange === 'above100' && effectivePrice < 100000) return false;

      // 4. Spice level
      if (selectedSpice !== 'all') {
        const hasSpice = (p.spiceLevels || []).some((s) => s.includes(selectedSpice));
        if (!hasSpice) return false;
      }

      // 5. Only flash sale / active promo
      if (onlySale && !p.isFlashSale && p.discountPercent <= 0 && !getProductPromoPrice(p).activePromo) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      const priceA = getProductPromoPrice(a).effectivePrice;
      const priceB = getProductPromoPrice(b).effectivePrice;
      if (sortBy === 'popular') return (b.soldCount || 0) - (a.soldCount || 0);
      if (sortBy === 'priceAsc') return priceA - priceB;
      if (sortBy === 'priceDesc') return priceB - priceA;
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      return 0;
    });
  }, [
    products,
    searchKeyword,
    activeExpression,
    parsedExpr,
    selectedCategory,
    priceRange,
    selectedSpice,
    sortBy,
    onlySale,
    getProductPromoPrice,
  ]);

  const resetFilters = () => {
    setSearchKeyword('');
    setAdvExpr('');
    setSelectedCategory('all');
    setPriceRange('all');
    setSelectedSpice('all');
    setOnlySale(false);
    setSortBy('popular');
  };

  const hasActiveFilters =
    searchKeyword ||
    advExpr ||
    selectedCategory !== 'all' ||
    priceRange !== 'all' ||
    selectedSpice !== 'all' ||
    onlySale;

  return (
    <div className="space-y-6">
      {/* Top Bar: Search, Title & Active Filter Tags */}
      <div className="bg-white p-5 rounded-3xl border border-stone-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-stone-900 flex items-center gap-2">
            <span>Thực Đơn ĂnVặtPro</span>
            <span className="text-xs bg-orange-100 text-orange-700 font-extrabold px-2.5 py-0.5 rounded-full">
              {filteredProducts.length} món ăn
            </span>
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Món làm tươi ngon khi có order, tự do tùy biến gia vị & cấp độ cay
          </p>
        </div>

        {/* Sort & Advanced Search Toggle */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setShowAdvSearch((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
              showAdvSearch || advExpr
                ? 'bg-orange-500 text-white border-orange-600 shadow-xs'
                : 'bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Tìm nâng cao (AND/OR/&lt;/&gt;)</span>
          </button>

          <span className="text-xs text-stone-500 font-semibold whitespace-nowrap flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5" /> Sắp xếp:
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="flex-1 md:flex-none px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-700 outline-none focus:border-orange-500"
          >
            <option value="popular">Bán chạy nhất 🔥</option>
            <option value="priceAsc">Giá: Thấp đến cao</option>
            <option value="priceDesc">Giá: Cao đến thấp</option>
            <option value="rating">Đánh giá cao nhất (★)</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-xl text-xs font-bold transition flex items-center gap-1"
              title="Đặt lại bộ lọc"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Đặt lại</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Advanced Expression Search Panel */}
      {showAdvSearch && (
        <div className="bg-white p-5 rounded-3xl border border-orange-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-black text-stone-900 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-orange-500" />
                <span>Bộ Lọc Biểu Thức Điều Kiện Nâng Cao (AND / OR / &lt; / &gt; / &lt;= / &gt;=)</span>
              </h2>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Ghép nhiều điều kiện bằng toán tử logic <code className="font-bold text-orange-700">AND</code>,{' '}
                <code className="font-bold text-orange-700">OR</code> và so sánh{' '}
                <code className="font-bold">&lt;, &gt;, &lt;=, &gt;=, =, !=, LIKE</code>.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Giá <= 40K AND ★ >= 4.7', expr: 'gia <= 40000 AND danh_gia >= 4.7' },
                { label: 'Giá < 30K OR Sale >= 20%', expr: 'gia < 30000 OR khuyen_mai >= 20' },
                { label: '(Giá >= 35K AND Tồn > 10) OR ★ >= 4.9', expr: '(gia >= 35000 AND ton_kho > 10) OR danh_gia >= 4.9' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setAdvExpr(preset.expr)}
                  className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Visual Rule Rows */}
          <div className="space-y-2">
            {advRules.map((rule, idx) => (
              <div key={rule.id} className="flex flex-wrap items-center gap-2 bg-stone-50 p-2 rounded-2xl border border-stone-200">
                {idx === 0 ? (
                  <span className="w-16 text-center text-[11px] font-black text-stone-500 uppercase">WHERE</span>
                ) : (
                  <select
                    value={rule.logic}
                    onChange={(e) => handleUpdateRule(rule.id, { logic: e.target.value })}
                    className="w-16 px-2 py-1.5 bg-orange-100 text-orange-800 font-black text-xs rounded-xl border border-orange-200 outline-none"
                  >
                    <option value="AND">AND</option>
                    <option value="OR">OR</option>
                  </select>
                )}

                <select
                  value={rule.field}
                  onChange={(e) => handleUpdateRule(rule.id, { field: e.target.value })}
                  className="px-2.5 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-bold text-stone-800 outline-none"
                >
                  {MENU_ADV_FIELDS.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.label} ({f.key})
                    </option>
                  ))}
                </select>

                <select
                  value={rule.operator}
                  onChange={(e) => handleUpdateRule(rule.id, { operator: e.target.value })}
                  className="px-2.5 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-black text-orange-700 outline-none"
                >
                  {rule.fieldType === 'number' ? (
                    <>
                      <option value="<">&lt; (Nhỏ hơn)</option>
                      <option value="<=">&lt;= (Nhỏ hơn hoặc bằng)</option>
                      <option value=">">&gt; (Lớn hơn)</option>
                      <option value=">=">&gt;= (Lớn hơn hoặc bằng)</option>
                      <option value="=">= (Bằng)</option>
                      <option value="!=">!= (Khác)</option>
                    </>
                  ) : (
                    <>
                      <option value="LIKE">LIKE (Chứa từ)</option>
                      <option value="=">= (Bằng)</option>
                      <option value="!=">!= (Khác)</option>
                    </>
                  )}
                </select>

                <input
                  type="text"
                  value={rule.value}
                  onChange={(e) => handleUpdateRule(rule.id, { value: e.target.value })}
                  placeholder={rule.fieldType === 'number' ? 'Nhập số (vd: 45000)...' : 'Nhập từ khóa...'}
                  className="flex-1 min-w-[140px] px-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-semibold outline-none focus:border-orange-500"
                />

                {advRules.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveRule(rule.id)}
                    className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition"
                    title="Xóa điều kiện"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleAddRule}
                className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-bold flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm điều kiện (AND / OR)</span>
              </button>
              <button
                type="button"
                onClick={() => syncRulesToExpr(advRules)}
                className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition"
              >
                Áp dụng các dòng trên
              </button>
              {advExpr && (
                <button
                  type="button"
                  onClick={() => setAdvExpr('')}
                  className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold transition"
                >
                  Xóa biểu thức
                </button>
              )}
            </div>
          </div>

          {/* Direct expression bar */}
          <div className="space-y-1">
            <div className="relative">
              <Search className="w-4 h-4 text-orange-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={advExpr}
                onChange={(e) => setAdvExpr(e.target.value)}
                placeholder='Nhập biểu thức trực tiếp: vd (gia <= 45000 AND danh_gia >= 4.6) OR khuyen_mai >= 20'
                className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs font-mono font-semibold text-stone-800 outline-none focus:bg-white focus:border-orange-500"
              />
            </div>
            {parsedExpr.error && (
              <p className="text-[11px] font-bold text-red-600 pl-2">
                Lỗi cú pháp biểu thức: {parsedExpr.error}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Mobile Filter Toggle Button */}
      <div className="lg:hidden flex items-center justify-between">
        <button
          type="button"
          onClick={() => setShowMobileFilter((prev) => !prev)}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-200 rounded-2xl text-xs font-bold text-stone-800 shadow-2xs active:scale-95 transition"
        >
          <SlidersHorizontal className="w-4 h-4 text-orange-600" />
          <span>{showMobileFilter ? 'Ẩn bộ lọc' : 'Bộ lọc & Danh mục'}</span>
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-orange-600" />
          )}
        </button>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-bold text-orange-600 px-3 py-2"
          >
            Xóa lọc
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Filter Sidebar (3 cols) */}
        <div
          className={`${
            showMobileFilter ? 'block' : 'hidden'
          } lg:block lg:col-span-3 bg-white p-5 rounded-3xl border border-stone-100 shadow-sm space-y-5 lg:sticky lg:top-24`}
        >
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <span className="text-xs font-black text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-orange-500" />
              <span>Bộ Lọc Thực Đơn</span>
            </span>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="text-[11px] text-orange-600 font-bold hover:underline"
              >
                Xóa lọc
              </button>
            )}
          </div>

          {/* 1. Category Filter */}
          <div>
            <label className="block text-xs font-bold text-stone-800 mb-2">
              Danh mục món:
            </label>
            <div className="space-y-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                    selectedCategory === cat.id
                      ? 'bg-orange-500 text-white font-bold shadow-xs'
                      : 'text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`text-[10px] ${
                      selectedCategory === cat.id ? 'text-white/80' : 'text-stone-400'
                    }`}
                  >
                    {cat.id === 'all'
                      ? products.length
                      : products.filter((p) => p.categoryId === cat.id).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Price Range Filter */}
          <div className="border-t border-stone-100 pt-4">
            <label className="block text-xs font-bold text-stone-800 mb-2">
              Khoảng giá (VNĐ):
            </label>
            <div className="space-y-1.5 text-xs text-stone-600">
              {[
                { id: 'all', label: 'Tất cả mức giá' },
                { id: 'under30', label: 'Dưới 30.000đ' },
                { id: '30to50', label: '30.000đ - 50.000đ' },
                { id: '50to100', label: '50.000đ - 100.000đ' },
                { id: 'above100', label: 'Trên 100.000đ (Combo)' },
              ].map((range) => (
                <label
                  key={range.id}
                  className="flex items-center gap-2 cursor-pointer hover:text-stone-900"
                >
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === range.id}
                    onChange={() => setPriceRange(range.id)}
                    className="accent-orange-600"
                  />
                  <span>{range.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 3. Spiciness Filter */}
          <div className="border-t border-stone-100 pt-4">
            <label className="block text-xs font-bold text-stone-800 mb-2 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
              <span>Cấp độ cay:</span>
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'Không cay', label: 'Không cay' },
                { id: 'Cay nhẹ', label: 'Cay nhẹ' },
                { id: 'Cay vừa', label: 'Cay vừa' },
                { id: 'Cay tê tái', label: 'Cay tê tái 🔥' },
              ].map((sp) => (
                <button
                  key={sp.id}
                  onClick={() => setSelectedSpice(sp.id)}
                  className={`p-1.5 rounded-lg text-xs font-medium border text-center transition ${
                    selectedSpice === sp.id
                      ? 'bg-orange-50 border-orange-500 text-orange-700 font-bold'
                      : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Special flags filter */}
          <div className="border-t border-stone-100 pt-4">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-stone-700">
              <input
                type="checkbox"
                checked={onlySale}
                onChange={(e) => setOnlySale(e.target.checked)}
                className="w-4 h-4 accent-orange-600 rounded"
              />
              <span className="flex items-center gap-1 text-red-600">
                <Sparkles className="w-3.5 h-3.5" /> Chỉ hiện món Flash Sale / Giảm giá
              </span>
            </label>
          </div>
        </div>

        {/* Right Product Grid (9 cols) */}
        <div className="lg:col-span-9 space-y-4">
          {filteredProducts.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-stone-100 text-center space-y-3">
              <Search className="w-12 h-12 text-stone-300 mx-auto" />
              <h3 className="text-base font-bold text-stone-800">
                Không tìm thấy món ăn nào phù hợp với bộ lọc!
              </h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Hãy thử nới lỏng các tiêu chí tìm kiếm hoặc bấm nút đặt lại bộ lọc để xem toàn bộ thực đơn.
              </p>
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl shadow-md transition"
              >
                Xem tất cả món
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
