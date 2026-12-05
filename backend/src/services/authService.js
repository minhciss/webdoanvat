import * as userDao from '../dao/userDao.js';
import * as reportDao from '../dao/reportDao.js';
import { hashPassword, verifyPassword, signToken } from '../utils/authUtils.js';

export async function login({ email, password, portal = 'customer' }) {
  const cleanIdentifier = String(email || '').trim();
  const cleanPassword = String(password || '');

  if (!cleanIdentifier) {
    const err = new Error('Email hoặc số điện thoại không được để trống');
    err.statusCode = 400;
    throw err;
  }
  if (!cleanPassword) {
    const err = new Error('Vui lòng nhập mật khẩu');
    err.statusCode = 400;
    throw err;
  }

  const found = await userDao.findByEmailOrPhone(cleanIdentifier, true);
  if (!found) {
    const err = new Error('Tài khoản không tồn tại hoặc sai email/SĐT');
    err.statusCode = 401;
    throw err;
  }

  if (found.status === 'blocked' || !found.isActive) {
    const err = new Error(
      'Tài khoản của bạn đã bị khóa bởi Quản trị viên! Vui lòng liên hệ hỗ trợ.'
    );
    err.statusCode = 403;
    throw err;
  }

  if (!verifyPassword(cleanPassword, found.passwordHash)) {
    const err = new Error('Mật khẩu không chính xác!');
    err.statusCode = 401;
    throw err;
  }

  if (portal === 'admin' && !['admin', 'staff'].includes(found.role)) {
    const err = new Error('Tài khoản khách hàng không có quyền truy cập Cổng Quản Trị (#admin)');
    err.statusCode = 403;
    throw err;
  }

  const { passwordHash, ...safeUser } = found;
  const token = signToken({
    id: safeUser.id,
    email: safeUser.email,
    name: safeUser.name,
    role: safeUser.role,
  });

  await reportDao.insertAuditLog({
    userEmail: safeUser.email,
    action: safeUser.role === 'admin' ? 'Đăng nhập Admin' : 'Đăng nhập',
    detail: `${safeUser.name} (${safeUser.role}) đã đăng nhập thành công`,
  });

  return { token, user: safeUser };
}

export async function register({ name, email, phone, password, address }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '').trim() || '123456';

  if (!cleanName || !cleanEmail) {
    const err = new Error('Họ tên và email là bắt buộc');
    err.statusCode = 400;
    throw err;
  }

  const existing = await userDao.findByEmailOrPhone(cleanEmail, false);
  if (existing) {
    const err = new Error('Email này đã được đăng ký');
    err.statusCode = 400;
    throw err;
  }

  const newUser = await userDao.createUser({
    id: `USR-${Date.now().toString().slice(-5)}`,
    name: cleanName,
    email: cleanEmail,
    phone: String(phone || '').trim(),
    address: String(address || '').trim() || 'Chưa cập nhật địa chỉ',
    passwordHash: hashPassword(cleanPass),
    role: 'customer',
    points: 50,
    rank: 'Mới',
    status: 'active',
    note: 'Tài khoản đăng ký trực tuyến.',
  });

  const token = signToken({
    id: newUser.id,
    email: newUser.email,
    name: newUser.name,
    role: newUser.role,
  });

  await reportDao.insertAuditLog({
    userEmail: newUser.email,
    action: 'Đăng ký tài khoản',
    detail: `Khách hàng mới ${newUser.name} (${newUser.email}) đăng ký tài khoản (+50 Xu)`,
  });

  return { token, user: newUser };
}

export async function getProfile(userId) {
  const user = await userDao.findById(userId, false);
  if (!user) {
    const err = new Error('Không tìm thấy thông tin tài khoản');
    err.statusCode = 404;
    throw err;
  }
  return user;
}

export async function updateProfile(userId, payload) {
  const updated = await userDao.updateUser(userId, {
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    address: payload.address,
  });
  return updated;
}

export async function changePassword(userId, { oldPassword, newPassword }) {
  if (!oldPassword || !newPassword) {
    const err = new Error('Vui lòng nhập đầy đủ mật khẩu cũ và mật khẩu mới');
    err.statusCode = 400;
    throw err;
  }
  if (String(newPassword).length < 6) {
    const err = new Error('Mật khẩu mới phải có ít nhất 6 ký tự');
    err.statusCode = 400;
    throw err;
  }

  const found = await userDao.findById(userId, true);
  if (!found) {
    const err = new Error('Tài khoản không tồn tại');
    err.statusCode = 404;
    throw err;
  }
  if (!verifyPassword(oldPassword, found.passwordHash)) {
    const err = new Error('Mật khẩu cũ không chính xác!');
    err.statusCode = 400;
    throw err;
  }

  await userDao.updatePassword(userId, hashPassword(newPassword));
  await reportDao.insertAuditLog({
    userEmail: found.email,
    action: 'Đổi mật khẩu',
    detail: `Người dùng ${found.email} đã thay đổi mật khẩu`,
  });
  return true;
}
