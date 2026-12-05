import { executeQuery } from '../config/db.js';

export function mapUserRow(row, includeSecret = false) {
  if (!row) return null;
  const createdStr = row.created_at
    ? String(row.created_at).slice(0, 10).split('-').reverse().join('/')
    : '';
  const mapped = {
    id: row.id,
    name: row.full_name,
    email: row.email,
    phone: row.phone || '',
    role: row.role || 'customer',
    address: row.address || '',
    points: Number(row.loyalty_points) || 0,
    orderCount: Number(row.order_count) || 0,
    totalSpent: Number(row.total_spent) || 0,
    rank: row.rank_name || 'Thành viên',
    status: row.status === 'blocked' || !row.is_active ? 'blocked' : 'active',
    isActive: Boolean(row.is_active) && row.status !== 'blocked',
    note: row.note || '',
    avatarUrl: row.avatar_url || null,
    joinedDate: createdStr,
  };
  if (includeSecret) {
    mapped.passwordHash = row.password_hash;
  }
  return mapped;
}

export async function findByEmailOrPhone(identifier, includeSecret = false) {
  const clean = String(identifier || '').trim();
  const rows = await executeQuery(
    `SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR phone = ? LIMIT 1`,
    [clean, clean]
  );
  return mapUserRow(rows[0], includeSecret);
}

export async function findById(id, includeSecret = false) {
  const rows = await executeQuery(`SELECT * FROM users WHERE id = ? LIMIT 1`, [id]);
  return mapUserRow(rows[0], includeSecret);
}

export async function findAllCustomers() {
  const rows = await executeQuery(
    `SELECT * FROM users WHERE role = 'customer' ORDER BY created_at DESC`
  );
  return rows.map((r) => mapUserRow(r, false));
}

export async function createUser(data) {
  await executeQuery(
    `INSERT INTO users (
      id, full_name, email, phone, password_hash, role, address,
      loyalty_points, order_count, total_spent, rank_name, status, note, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.id,
      data.name,
      data.email,
      data.phone || '',
      data.passwordHash,
      data.role || 'customer',
      data.address || '',
      Number(data.points) || 0,
      Number(data.orderCount) || 0,
      Number(data.totalSpent) || 0,
      data.rank || 'Thành viên',
      data.status || 'active',
      data.note || '',
      data.status === 'blocked' ? 0 : 1,
    ]
  );
  return findById(data.id);
}

export async function updateUser(id, fields) {
  await executeQuery(
    `UPDATE users SET
      full_name = COALESCE(?, full_name),
      email = COALESCE(?, email),
      phone = COALESCE(?, phone),
      address = COALESCE(?, address),
      loyalty_points = COALESCE(?, loyalty_points),
      rank_name = COALESCE(?, rank_name),
      note = COALESCE(?, note),
      status = COALESCE(?, status),
      is_active = COALESCE(?, is_active)
    WHERE id = ?`,
    [
      fields.name ?? null,
      fields.email ?? null,
      fields.phone ?? null,
      fields.address ?? null,
      fields.points !== undefined ? Number(fields.points) : null,
      fields.rank ?? null,
      fields.note ?? null,
      fields.status ?? null,
      fields.status !== undefined ? (fields.status === 'blocked' ? 0 : 1) : null,
      id,
    ]
  );
  return findById(id);
}

export async function updatePassword(id, passwordHash) {
  await executeQuery(`UPDATE users SET password_hash = ? WHERE id = ?`, [passwordHash, id]);
}

export async function setStatus(id, nextStatus) {
  const isActive = nextStatus === 'blocked' ? 0 : 1;
  await executeQuery(`UPDATE users SET status = ?, is_active = ? WHERE id = ?`, [
    nextStatus,
    isActive,
    id,
  ]);
  return findById(id);
}

export async function adjustPoints(id, delta) {
  await executeQuery(
    `UPDATE users SET loyalty_points = GREATEST(0, loyalty_points + ?) WHERE id = ?`,
    [Number(delta) || 0, id]
  );
  return findById(id);
}

export async function removeCustomer(id) {
  const existing = await findById(id);
  if (!existing) return null;
  await executeQuery(`DELETE FROM users WHERE id = ? AND role = 'customer'`, [id]);
  return existing;
}
