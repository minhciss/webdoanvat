import * as productDao from '../dao/productDao.js';
import * as reportDao from '../dao/reportDao.js';

const DEFAULT_FALLBACK_IMAGE = '/images/products/banh_trang_cuon.jpg';

const CATEGORY_MAP_LOOKUP = {
  'banh-trang': 'Bánh tráng',
  'do-chien': 'Đồ chiên giòn',
  'an-vat-cay': 'Ăn vặt cay tê',
  'che-trang-mieng': 'Chè & Tráng miệng',
  'tra-sua-nuoc': 'Trà sữa & Nước',
  combo: 'Combo cày phim',
};

function normalizeCategoryId(rawCat) {
  const val = String(rawCat || '').trim();
  if (CATEGORY_MAP_LOOKUP[val]) return val;
  const lower = val.toLowerCase();
  if (lower.includes('bánh tráng')) return 'banh-trang';
  if (lower.includes('chiên')) return 'do-chien';
  if (lower.includes('cay') || lower.includes('khô') || lower.includes('chân gà')) return 'an-vat-cay';
  if (lower.includes('chè') || lower.includes('tráng miệng') || lower.includes('flan')) return 'che-trang-mieng';
  if (lower.includes('trà') || lower.includes('nước') || lower.includes('uống')) return 'tra-sua-nuoc';
  if (lower.includes('combo')) return 'combo';
  return 'banh-trang';
}

function normalizeProductInput(raw, forcedId = null) {
  const name = String(raw.name || raw['Tên Món'] || raw['Tên Món Ăn'] || '').trim();
  if (!name) {
    const err = new Error('Tên sản phẩm là bắt buộc');
    err.statusCode = 400;
    throw err;
  }

  const categoryId = normalizeCategoryId(raw.categoryId || raw['Danh Mục']);
  const discountPercent = Math.max(0, Math.min(90, Number(raw.discountPercent ?? raw['Giảm Giá (%)'] ?? 0) || 0));
  const rawOriginal = Number(raw.originalPrice ?? raw['Giá Gốc'] ?? raw.price ?? raw['Giá'] ?? raw['Đơn Giá'] ?? 30000) || 30000;
  const rawPrice = Number(raw.price ?? raw['Giá Bán'] ?? raw['Giá'] ?? raw['Đơn Giá'] ?? 0) || Math.round(rawOriginal * (1 - discountPercent / 100));
  const finalOriginal = Math.max(rawOriginal, rawPrice);
  const costPrice = Number(raw.costPrice ?? raw['Giá Vốn'] ?? 0) || Math.round(rawPrice * 0.55);
  const stock = Math.max(0, Number(raw.stock ?? raw['Tồn Kho'] ?? 50) || 0);

  let spiceLevels = raw.spiceLevels ?? raw['Cấp Độ Cay'];
  if (typeof spiceLevels === 'string') {
    spiceLevels = spiceLevels.split(',').map((s) => s.trim()).filter(Boolean);
  }
  if (!Array.isArray(spiceLevels) || spiceLevels.length === 0) {
    spiceLevels = ['Không cay', 'Cay nhẹ', 'Cay vừa'];
  }

  // Sửa chuẩn field `image` (hỗ trợ cả fallback `imageUrl` hoặc cột Excel 'Hình Ảnh')
  const image = String(raw.image || raw.imageUrl || raw['Hình Ảnh'] || '').trim() || DEFAULT_FALLBACK_IMAGE;

  return {
    id: forcedId || String(raw.id || raw['Mã Món'] || `AV-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 90 + 10)}`).trim(),
    categoryId,
    categoryName: CATEGORY_MAP_LOOKUP[categoryId] || 'Món ăn vặt',
    name,
    price: rawPrice,
    costPrice,
    originalPrice: finalOriginal,
    discountPercent,
    stock,
    defaultSpice: raw.defaultSpice || spiceLevels[0] || 'Cay vừa',
    spiceLevels,
    image,
    description: String(raw.description || raw['Mô Tả'] || 'Món ăn vặt thơm ngon tại ĂnVặtPro').trim(),
    ingredients: String(raw.ingredients || '').trim(),
    isFlashSale: Boolean(raw.isFlashSale),
    isBestSeller: Boolean(raw.isBestSeller),
    isNew: raw.isNew !== undefined ? Boolean(raw.isNew) : true,
    status: stock <= 0 ? 'out_of_stock' : raw.status || 'available',
  };
}

export async function listProducts(query) {
  return productDao.findAll(query);
}

export async function getProductById(id) {
  const product = await productDao.findById(id);
  if (!product) {
    const err = new Error('Không tìm thấy sản phẩm');
    err.statusCode = 404;
    throw err;
  }
  return product;
}

export async function listCategories() {
  return productDao.findCategories();
}

export async function createProduct(payload, actorEmail) {
  const normalized = normalizeProductInput(payload);
  const created = await productDao.create(normalized);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Thêm món mới',
    detail: `Thêm "${created.name}" (${created.id}) vào thực đơn`,
  });
  return created;
}

export async function importProductsFromExcel(rows, actorEmail) {
  if (!Array.isArray(rows) || rows.length === 0) {
    const err = new Error('Danh sách sản phẩm import từ Excel trống');
    err.statusCode = 400;
    throw err;
  }

  const normalizedList = rows
    .filter((r) => r && (r.name || r['Tên Món'] || r['Tên Món Ăn']))
    .map((r, idx) =>
      normalizeProductInput(
        r,
        String(r.id || r['Mã Món'] || '').trim() || `EX-${Date.now().toString().slice(-4)}-${idx + 1}`
      )
    );

  if (normalizedList.length === 0) {
    const err = new Error('Không tìm thấy dòng hợp lệ nào (cần cột "Tên Món" hoặc "name")');
    err.statusCode = 400;
    throw err;
  }

  const saved = await productDao.createMany(normalizedList);
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Import Excel sản phẩm',
    detail: `Đã nhập/cập nhật ${saved.length} món ăn từ file Excel vào CSDL MySQL`,
  });
  return saved;
}

export async function updateProduct(id, payload, actorEmail) {
  const existing = await productDao.findById(id);
  if (!existing) {
    const err = new Error('Không tìm thấy sản phẩm');
    err.statusCode = 404;
    throw err;
  }

  const updated = await productDao.update(id, {
    ...payload,
    image: payload.image || payload.imageUrl || existing.image,
  });

  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Cập nhật sản phẩm',
    detail: `Cập nhật thông tin món "${updated.name}" (${id}) - Tồn: ${updated.stock}`,
  });

  return updated;
}

export async function toggleProductStatus(id, actorEmail) {
  const existing = await productDao.findById(id);
  if (!existing) {
    const err = new Error('Không tìm thấy sản phẩm');
    err.statusCode = 404;
    throw err;
  }
  const nextStatus = existing.status === 'available' ? 'out_of_stock' : 'available';
  const updated = await productDao.update(id, { status: nextStatus });
  await reportDao.insertAuditLog({
    userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
    action: 'Đổi trạng thái món',
    detail: `${existing.name} chuyển sang trạng thái: ${nextStatus}`,
  });
  return updated;
}

export async function deleteProduct(id, actorEmail) {
  try {
    const deleted = await productDao.remove(id);
    if (!deleted) {
      const err = new Error('Không tìm thấy sản phẩm');
      err.statusCode = 404;
      throw err;
    }
    await reportDao.insertAuditLog({
      userEmail: actorEmail || 'Admin (admin@anvatpro.vn)',
      action: 'Xóa món ăn',
      detail: `Xóa món "${deleted.name}" (${id}) khỏi thực đơn`,
    });
    return deleted;
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      const fkErr = new Error('Không thể xóa món ăn đã có lịch sử trong đơn hàng! Hãy chuyển sang Tạm dừng bán.');
      fkErr.statusCode = 400;
      throw fkErr;
    }
    throw err;
  }
}
