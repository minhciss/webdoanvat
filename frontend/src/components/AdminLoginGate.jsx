import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Lock, Mail, Eye, EyeOff, ArrowLeft, AlertCircle } from 'lucide-react';

export default function AdminLoginGate() {
  const { user, login, logout, setViewMode } = useApp();

  const [email, setEmail] = useState('admin@anvatpro.vn');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isNonAdminLoggedIn = Boolean(user && !['admin', 'staff'].includes(user.role));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const ok = await login(email.trim(), password, 'admin');
      if (!ok) {
        setErrorMsg('Đăng nhập thất bại. Vui lòng kiểm tra lại email/mật khẩu Quản trị viên!');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Không thể đăng nhập Quản trị viên!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-7 space-y-6 border border-slate-200">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-orange-600 text-white mx-auto flex items-center justify-center shadow-lg shadow-orange-600/30">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-black text-slate-900">
            Xác Thực Cổng Quản Trị (#admin)
          </h1>
          <p className="text-xs text-slate-500">
            Khu vực dành riêng cho Quản trị viên. Vui lòng đăng nhập bằng tài khoản Admin hợp lệ để tiếp tục.
          </p>
        </div>

        {isNonAdminLoggedIn && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 space-y-1.5">
            <p className="font-bold">
              Bạn đang đăng nhập tài khoản Khách hàng ({user.email}).
            </p>
            <p className="text-[11px]">
              Tài khoản khách hàng không được phép truy cập khu vực Admin. Hãy đăng xuất hoặc đăng nhập tài khoản Admin bên dưới.
            </p>
            <button
              type="button"
              onClick={logout}
              className="text-xs font-bold text-amber-900 underline cursor-pointer"
            >
              Đăng xuất tài khoản khách hiện tại
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Email Quản trị viên *</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@anvatpro.vn"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-orange-500 focus:bg-white font-medium"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Mật khẩu Admin *</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu Admin..."
                className="w-full pl-9 pr-10 py-2.5 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-orange-500 focus:bg-white font-medium"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-orange-600"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Tài khoản mẫu đồ án: <code className="font-bold text-slate-600">admin@anvatpro.vn</code> / mật khẩu <code className="font-bold text-slate-600">123456</code>
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-black rounded-2xl shadow-md transition cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? 'Đang xác thực...' : 'Đăng Nhập Vào Quản Trị'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setViewMode('customer')}
          className="w-full py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-2xl transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay Lại Trang Mua Hàng</span>
        </button>
      </div>
    </div>
  );
}
