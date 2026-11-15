import React from 'react';
import { CATEGORIES } from '../data/mockData';
import {
  Sparkles,
  Flame,
  Utensils,
  Soup,
  IceCream,
  Coffee,
  PackageCheck,
} from 'lucide-react';

const ICON_MAP = {
  Sparkles: Sparkles,
  Flame: Flame,
  Utensils: Utensils,
  Soup: Soup,
  IceCream: IceCream,
  Coffee: Coffee,
  PackageCheck: PackageCheck,
};

export default function CategoryNav({ selectedCategory, onSelectCategory }) {
  return (
    <div className="bg-white p-3 sm:p-4 rounded-xl border border-slate-200 shadow-2xs">
      <div className="flex items-center justify-between mb-3 px-1">
        <div>
          <h2 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Danh Mục Thực Đơn</span>
            <span className="text-[11px] bg-orange-100 text-orange-800 font-semibold px-2 py-0.5 rounded border border-orange-200">
              {CATEGORIES.length} Phân Loại
            </span>
          </h2>
        </div>
        <p className="text-xs text-slate-500 hidden sm:block">
          Bấm để lọc nhanh các món khoái khẩu
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {CATEGORIES.map((cat) => {
          const IconComp = ICON_MAP[cat.icon] || Sparkles;
          const isSelected = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex flex-col items-center justify-center p-2.5 rounded-lg transition text-center relative border ${
                isSelected
                  ? 'bg-orange-600 text-white border-orange-600 shadow-2xs'
                  : 'bg-slate-50 hover:bg-orange-50 text-slate-700 hover:text-orange-700 border-slate-200/80'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center mb-1.5 transition ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-orange-600 shadow-2xs'
                }`}
              >
                <IconComp className="w-4 h-4" />
              </div>

              <span className="text-xs font-semibold leading-tight line-clamp-1">
                {cat.name}
              </span>

              <span
                className={`text-[10px] mt-0.5 ${
                  isSelected ? 'text-white/80' : 'text-slate-400'
                }`}
              >
                {cat.count} món
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
