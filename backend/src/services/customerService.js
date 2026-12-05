import * as userDao from '../dao/userDao.js';
import * as reportDao from '../dao/reportDao.js';
import { hashPassword } from '../utils/authUtils.js';

export async function listCustomers() {
  return userDao.findAllCustomers();
}

export async function createCustomer(payload, actorEmail) {
  const cleanName = String(payload.name || '').trim();
  const cleanPhone = String(payload.phone || '').trim();
  const cleanEmail = String(payload.email || `${cleanPhone}@anvatpro.vn`).trim().toLowerCase();

  if (!cleanName || !cleanPhone) {
    const err = new Error('Họ tên và số điện thoại khách hàng là bắt buộc');
    err.statusCode = 400;
    throw err;
  }

  const existing = await userDao.findByEmailOrPhone(cleanEmail, false);
  if (existing) {
    const err = new Error(`Email ${cleanEmail} đã tồn tại trong hệ thống`);
    err.statusCode = 400;
    throw err;
  }

  const created = await userDao.createUser({
    id: `USR-${Date.now().toString().slice(-4)}`,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    address: payload.address || 'Chưa cập nhật địa chỉ',
    passwordHash: hashPassword(payload.password || '123456'),
    role: 'customer',
    points: Number(payload.points) || 0,
    rank: payload.rank || 'Thành viên',
    status: 'active',
    note: payload.note || '',
  });

  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Thêm khách hàng',
    detail: `Tạo tài khoản khách hàng mới: ${created.name} (${created.phone})`,
  });

  return created;
}

export async function updateCustomer(id, payload, actorEmail) {
  const updated = await userDao.updateUser(id, payload);
  if (!updated) {
    const err = new Error('Không tìm thấy khách hàng');
    err.statusCode = 404;
    throw err;
  }
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Cập nhật khách hàng',
    detail: `Sửa thông tin khách hàng ${updated.name} (#${id})`,
  });
  return updated;
}

export async function toggleCustomerStatus(id, actorEmail) {
  const existing = await userDao.findById(id, false);
  if (!existing) {
    const err = new Error('Không tìm thấy khách hàng');
    err.statusCode = 404;
    throw err;
  }
  const nextStatus = existing.status === 'blocked' ? 'active' : 'blocked';
  const updated = await userDao.setStatus(id, nextStatus);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Đổi trạng thái tài khoản',
    detail: `Tài khoản ${existing.name} (${existing.email}) chuyển sang: ${nextStatus}`,
  });
  return updated;
}

export async function adjustCustomerPoints(id, { diff, reason }, actorEmail) {
  const updated = await userDao.adjustPoints(id, Number(diff) || 0);
  if (!updated) {
    const err = new Error('Không tìm thấy khách hàng');
    err.statusCode = 404;
    throw err;
  }
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Điều chỉnh điểm thưởng',
    detail: `Khách ${updated.name} (#${id}) ${diff > 0 ? '+' : ''}${diff} Xu - Lý do: ${reason || ''}`,
  });
  return updated;
}

export async function deleteCustomer(id, actorEmail) {
  const deleted = await userDao.removeCustomer(id);
  if (!deleted) {
    const err = new Error('Không tìm thấy khách hàng');
    err.statusCode = 404;
    throw err;
  }
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Xóa khách hàng',
    detail: `Xóa tài khoản khách ${deleted.name} (${deleted.id})`,
  });
  return deleted;
}
