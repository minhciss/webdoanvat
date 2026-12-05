import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  Users,
  PackageCheck,
  Ticket,
  TicketPercent,
  Tag,
  Receipt,
  MessageSquare,
  FileClock,
  Bell,
  LogOut,
  Flame,
  BarChart3,
  GraduationCap,
} from 'lucide-react';

export default function AdminLayout({ children }) {
  const {
    adminTab,
    setAdminTab,
    orders,
    products,
    logout,
    customers,
  } = useApp();

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;

  const navItems = [
    { id: 'dashboard', label: 'Tổng Quan Doanh Thu', icon: LayoutDashboard },
    { id: 'reports', label: 'Thống Kê & Báo Cáo', icon: BarChart3 },
    {
      id: 'orders',
      label: 'Quản Lý Đơn Hàng',
      icon: ShoppingBag,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : null,
      badgeColor: 'bg-red-600',
    },
    { id: 'products', label: 'Quản Lý Thực Đơn', icon: UtensilsCrossed },
    {
      id: 'customers',
      label: 'Quản Lý Khách Hàng',
      icon: Users,
      badge: customers.length > 0 ? customers.length : null,
      badgeColor: 'bg-blue-600',
    },
    {
      id: 'inventory',
      label: 'Quản Lý Kho & Tồn',
      icon: PackageCheck,
      badge: lowStockCount > 0 ? lowStockCount : null,
      badgeColor: 'bg-amber-600',
    },
    {
      id: 'vouchers',
      label: 'Chương trình khuyến mãi',
      icon: TicketPercent,
      children: [
        { id: 'promo-products', label: 'Giảm sản phẩm', icon: Tag },
        { id: 'promo-invoices', label: 'Giảm hóa đơn', icon: Receipt },
        { id: 'promo-vouchers', label: 'Voucher xài 1 lần', icon: Ticket },
      ],
    },
    { id: 'reviews', label: 'Đánh Giá & Phản Hồi', icon: MessageSquare },
    { id: 'logs', label: 'Nhật Ký Hệ Thống (Audit)', icon: FileClock },
  ];

  const activeNavLabel = (() => {
    for (const item of navItems) {
      if (item.id === adminTab) return item.label;
      const sub = item.children?.find((c) => c.id === adminTab);
      if (sub) return `${item.label} • ${sub.label}`;
    }
    return '';
  })();

  return (
    <div className="print-layout-root min-h-screen bg-slate-100 flex flex-col md:flex-row text-slate-800">
      {/* Sidebar Navigation */}
      <aside className="no-print w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 shadow-md border-r border-slate-800">
        <div>
          {/* Logo & Portal title */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-orange-600 flex items-center justify-center text-white">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-white text-base tracking-tight">
                  ĂnVặt<span className="text-orange-400">Pro</span>
                </span>
                <span className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  QUẢN TRỊ ĐỒ ÁN CNPM
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isParentGroupActive =
                adminTab === item.id || item.children?.some((c) => c.id === adminTab);
              const isExactActive = adminTab === item.id;

              return (
                <div key={item.id} className="space-y-1">
                  <button
                    onClick={() => setAdminTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition text-left ${
                      isExactActive
                        ? 'bg-orange-600 text-white shadow-2xs'
                        : isParentGroupActive
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`text-[10px] text-white font-bold px-1.5 py-0.2 rounded ${
                          item.badgeColor || 'bg-orange-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>

                  {item.children && (
                    <div className="ml-4 pl-2.5 border-l border-slate-700/80 space-y-0.5">
                      {item.children.map((sub) => {
                        const SubIcon = sub.icon;
                        const isSubActive = adminTab === sub.id;
                        return (
                          <button
                            key={sub.id}
                            onClick={() => setAdminTab(sub.id)}
                            className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition text-left ${
                              isSubActive
                                ? 'bg-orange-600 text-white shadow-2xs'
                                : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                            }`}
                          >
                            <SubIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{sub.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile info */}
        <div className="p-3 border-t border-slate-800">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-orange-600 text-white font-bold text-xs flex items-center justify-center">
                AD
              </div>
              <div>
                <p className="text-white font-semibold leading-tight">Admin Portal</p>
                <p className="text-[10px] text-slate-400">admin@anvatpro.vn</p>
              </div>
            </div>

            <button
              onClick={logout}
              className="text-slate-400 hover:text-red-400 p-1 rounded transition cursor-pointer"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="print-layout-content flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="no-print bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
              {activeNavLabel}
            </h1>
            <span className="text-[11px] bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded border border-slate-200">
              Đồ Án CNPM 2026-2027
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold">
            {pendingOrdersCount > 0 && (
              <button
                onClick={() => setAdminTab('orders')}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-md font-bold text-[11px]"
              >
                <Bell className="w-3 h-3 text-red-600" />
                <span>{pendingOrdersCount} đơn chờ duyệt</span>
              </button>
            )}

            <div className="text-slate-500 hidden sm:flex items-center gap-1.5 text-xs">
              <GraduationCap className="w-4 h-4 text-orange-600" />
              <span>Học kỳ 1 (2026 - 2027) • Đồ Án Môn CNPM</span>
            </div>
          </div>
        </header>

        {/* Tab Content Container */}
        <main className="print-layout-main p-4 sm:p-5 flex-1 max-w-7xl w-full mx-auto space-y-5">
          {children}
        </main>
      </div>
    </div>
  );
}
