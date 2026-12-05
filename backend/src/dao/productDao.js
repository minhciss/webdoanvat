import { executeQuery, withTransaction } from '../config/db.js';
import { compileProductSearchToSQL, hasStructuredExpression } from '../utils/searchParser.js';

export function mapProductRow(row) {
  if (!row) return null;
  let spiceLevels = ['Cay vừa'];
  if (Array.isArray(row.spice_levels)) {
    spiceLevels = row.spice_levels;
  } else if (typeof row.spice_levels === 'string' && row.spice_levels.trim()) {
    try {
      spiceLevels = JSON.parse(row.spice_levels);
    } catch {
      spiceLevels = row.spice_levels.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }

  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category_name || 'Món ăn vặt',
    name: row.name,
    price: Number(row.price) || 0,
    costPrice: Number(row.cost_price) || 0,
    originalPrice: Number(row.original_price) || Number(row.price) || 0,
    discountPercent: Number(row.discount_percent) || 0,
    rating: Number(row.rating) || 5.0,
    reviewCount: Number(row.review_count) || 0,
    soldCount: Number(row.sold_count) || 0,
    stock: Number(row.stock) || 0,
    defaultSpice: row.default_spice || 'Cay vừa',
    spiceLevels,
    image: row.image_url || '/images/products/banh_trang_cuon.jpg',
    description: row.description || '',
    ingredients: row.ingredients || '',
    isFlashSale: Boolean(row.is_flash_sale),
    isBestSeller: Boolean(row.is_best_seller),
    isNew: Boolean(row.is_new),
    status: row.status || 'available',
    createdAt: row.created_at,
  };
}

export async function findAll({ category, search, expression, sort } = {}) {
  let sql = `
    SELECT p.*, c.name AS category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE 1=1
  `;
  const params = [];

  if (category && category !== 'all') {
    sql += ` AND p.category_id = ?`;
    params.push(category);
  }

  const rawExpr = String(expression || search || '').trim();
  if (rawExpr) {
    if (hasStructuredExpression(rawExpr)) {
      const compiled = compileProductSearchToSQL(rawExpr);
      if (compiled.sql) {
        sql += ` AND (${compiled.sql})`;
        params.push(...compiled.params);
      }
    } else {
      sql += ` AND (LOWER(p.name) LIKE LOWER(?) OR LOWER(p.description) LIKE LOWER(?) OR LOWER(p.id) LIKE LOWER(?))`;
      params.push(`%${rawExpr}%`, `%${rawExpr}%`, `%${rawExpr}%`);
    }
  }

  if (sort === 'price-asc' || sort === 'priceAsc') {
    sql += ` ORDER BY p.price ASC`;
  } else if (sort === 'price-desc' || sort === 'priceDesc') {
    sql += ` ORDER BY p.price DESC`;
  } else if (sort === 'rating') {
    sql += ` ORDER BY p.rating DESC, p.sold_count DESC`;
  } else {
    sql += ` ORDER BY p.sold_count DESC, p.created_at DESC`;
  }

  const rows = await executeQuery(sql, params);
  return rows.map(mapProductRow);
}

export async function findById(id) {
  const rows = await executeQuery(
    `SELECT p.*, c.name AS category_name
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.id = ? LIMIT 1`,
    [id]
  );
  return mapProductRow(rows[0]);
}

export async function findCategories() {
  const rows = await executeQuery(
    `SELECT c.*, COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id
     ORDER BY c.display_order ASC`
  );
  return [
    { id: 'all', name: 'Tất cả món', icon: 'Sparkles', count: rows.reduce((s, r) => s + Number(r.product_count || 0), 0) },
    ...rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      icon: r.icon || 'Utensils',
      description: r.description,
      count: Number(r.product_count || 0),
    })),
  ];
}

export async function create(prod) {
  await executeQuery(
    `INSERT INTO products (
      id, category_id, name, price, cost_price, original_price, discount_percent,
      rating, review_count, sold_count, stock, default_spice, spice_levels,
      image_url, description, ingredients, is_flash_sale, is_best_seller, is_new, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      prod.id,
      prod.categoryId,
      prod.name,
      prod.price,
      prod.costPrice,
      prod.originalPrice,
      prod.discountPercent,
      prod.rating ?? 5.0,
      prod.reviewCount ?? 0,
      prod.soldCount ?? 0,
      prod.stock ?? 0,
      prod.defaultSpice || 'Cay vừa',
      JSON.stringify(prod.spiceLevels || ['Cay vừa']),
      prod.image,
      prod.description || '',
      prod.ingredients || '',
      prod.isFlashSale ? 1 : 0,
      prod.isBestSeller ? 1 : 0,
      prod.isNew ? 1 : 0,
      prod.status || 'available',
    ]
  );
  return findById(prod.id);
}

export async function createMany(items) {
  return withTransaction(async (conn) => {
    const inserted = [];
    for (const prod of items) {
      await executeQuery(
        `INSERT INTO products (
          id, category_id, name, price, cost_price, original_price, discount_percent,
          rating, review_count, sold_count, stock, default_spice, spice_levels,
          image_url, description, ingredients, is_flash_sale, is_best_seller, is_new, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          name = VALUES(name),
          category_id = VALUES(category_id),
          price = VALUES(price),
          cost_price = VALUES(cost_price),
          original_price = VALUES(original_price),
          discount_percent = VALUES(discount_percent),
          stock = VALUES(stock),
          image_url = VALUES(image_url),
          description = VALUES(description),
          spice_levels = VALUES(spice_levels),
          status = VALUES(status)`,
        [
          prod.id,
          prod.categoryId,
          prod.name,
          prod.price,
          prod.costPrice,
          prod.originalPrice,
          prod.discountPercent,
          5.0,
          0,
          0,
          prod.stock,
          prod.defaultSpice || 'Cay vừa',
          JSON.stringify(prod.spiceLevels || ['Cay vừa']),
          prod.image,
          prod.description || '',
          prod.ingredients || '',
          prod.isFlashSale ? 1 : 0,
          prod.isBestSeller ? 1 : 0,
          prod.isNew ? 1 : 0,
          prod.status || 'available',
        ],
        conn
      );
      const rows = await executeQuery(
        `SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?`,
        [prod.id],
        conn
      );
      if (rows[0]) inserted.push(mapProductRow(rows[0]));
    }
    return inserted;
  });
}

export async function update(id, fields) {
  await executeQuery(
    `UPDATE products SET
      category_id = COALESCE(?, category_id),
      name = COALESCE(?, name),
      price = COALESCE(?, price),
      cost_price = COALESCE(?, cost_price),
      original_price = COALESCE(?, original_price),
      discount_percent = COALESCE(?, discount_percent),
      stock = COALESCE(?, stock),
      default_spice = COALESCE(?, default_spice),
      spice_levels = COALESCE(?, spice_levels),
      image_url = COALESCE(?, image_url),
      description = COALESCE(?, description),
      ingredients = COALESCE(?, ingredients),
      is_flash_sale = COALESCE(?, is_flash_sale),
      is_best_seller = COALESCE(?, is_best_seller),
      is_new = COALESCE(?, is_new),
      status = COALESCE(?, status)
    WHERE id = ?`,
    [
      fields.categoryId ?? null,
      fields.name ?? null,
      fields.price ?? null,
      fields.costPrice ?? null,
      fields.originalPrice ?? null,
      fields.discountPercent ?? null,
      fields.stock ?? null,
      fields.defaultSpice ?? null,
      fields.spiceLevels ? JSON.stringify(fields.spiceLevels) : null,
      fields.image ?? null,
      fields.description ?? null,
      fields.ingredients ?? null,
      fields.isFlashSale !== undefined ? (fields.isFlashSale ? 1 : 0) : null,
      fields.isBestSeller !== undefined ? (fields.isBestSeller ? 1 : 0) : null,
      fields.isNew !== undefined ? (fields.isNew ? 1 : 0) : null,
      fields.status ?? null,
      id,
    ]
  );
  return findById(id);
}

export async function remove(id) {
  const existing = await findById(id);
  if (!existing) return null;
  await executeQuery(`DELETE FROM products WHERE id = ?`, [id]);
  return existing;
}
