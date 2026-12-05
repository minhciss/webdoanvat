/**
 * Bộ phân tích & biên dịch biểu thức tìm kiếm nâng cao:
 * Hỗ trợ đầy đủ: AND, OR, <, >, <=, >=, =, !=, LIKE, dấu ngoặc ()
 * Áp dụng whitelist cột để chống SQL Injection 100%.
 */

export const ORDER_FIELD_MAP = {
  id: { sql: 'o.id', key: 'id', type: 'string' },
  ma: { sql: 'o.id', key: 'id', type: 'string' },
  madon: { sql: 'o.id', key: 'id', type: 'string' },
  ma_don: { sql: 'o.id', key: 'id', type: 'string' },
  customername: { sql: 'o.customer_name', key: 'customerName', type: 'string' },
  ten: { sql: 'o.customer_name', key: 'customerName', type: 'string' },
  khachhang: { sql: 'o.customer_name', key: 'customerName', type: 'string' },
  khach_hang: { sql: 'o.customer_name', key: 'customerName', type: 'string' },
  customerphone: { sql: 'o.customer_phone', key: 'customerPhone', type: 'string' },
  sdt: { sql: 'o.customer_phone', key: 'customerPhone', type: 'string' },
  phone: { sql: 'o.customer_phone', key: 'customerPhone', type: 'string' },
  totalamount: { sql: 'o.total_amount', key: 'totalAmount', type: 'number' },
  tongtien: { sql: 'o.total_amount', key: 'totalAmount', type: 'number' },
  tong_tien: { sql: 'o.total_amount', key: 'totalAmount', type: 'number' },
  gia: { sql: 'o.total_amount', key: 'totalAmount', type: 'number' },
  shippingfee: { sql: 'o.shipping_fee', key: 'shippingFee', type: 'number' },
  phiship: { sql: 'o.shipping_fee', key: 'shippingFee', type: 'number' },
  phi_ship: { sql: 'o.shipping_fee', key: 'shippingFee', type: 'number' },
  discountamount: { sql: 'o.discount_amount', key: 'discountAmount', type: 'number' },
  giamgia: { sql: 'o.discount_amount', key: 'discountAmount', type: 'number' },
  giam_gia: { sql: 'o.discount_amount', key: 'discountAmount', type: 'number' },
  status: { sql: 'o.status', key: 'status', type: 'string' },
  trangthai: { sql: 'o.status', key: 'status', type: 'string' },
  trang_thai: { sql: 'o.status', key: 'status', type: 'string' },
  paymentmethod: { sql: 'o.payment_method', key: 'paymentMethod', type: 'string' },
  thanhtoan: { sql: 'o.payment_method', key: 'paymentMethod', type: 'string' },
  thanh_toan: { sql: 'o.payment_method', key: 'paymentMethod', type: 'string' },
  paymentstatus: { sql: 'o.payment_status', key: 'paymentStatus', type: 'string' },
  orderdate: { sql: 'o.order_date', key: 'orderDate', type: 'string' },
  ngay: { sql: 'o.order_date', key: 'orderDate', type: 'string' },
  ngay_dat: { sql: 'o.order_date', key: 'orderDate', type: 'string' },
};

export const PRODUCT_FIELD_MAP = {
  id: { sql: 'p.id', key: 'id', type: 'string' },
  ma: { sql: 'p.id', key: 'id', type: 'string' },
  name: { sql: 'p.name', key: 'name', type: 'string' },
  ten: { sql: 'p.name', key: 'name', type: 'string' },
  price: { sql: 'p.price', key: 'price', type: 'number' },
  gia: { sql: 'p.price', key: 'price', type: 'number' },
  originalprice: { sql: 'p.original_price', key: 'originalPrice', type: 'number' },
  giagoc: { sql: 'p.original_price', key: 'originalPrice', type: 'number' },
  discountpercent: { sql: 'p.discount_percent', key: 'discountPercent', type: 'number' },
  khuyenmai: { sql: 'p.discount_percent', key: 'discountPercent', type: 'number' },
  khuyen_mai: { sql: 'p.discount_percent', key: 'discountPercent', type: 'number' },
  stock: { sql: 'p.stock', key: 'stock', type: 'number' },
  tonkho: { sql: 'p.stock', key: 'stock', type: 'number' },
  ton: { sql: 'p.stock', key: 'stock', type: 'number' },
  soldcount: { sql: 'p.sold_count', key: 'soldCount', type: 'number' },
  daban: { sql: 'p.sold_count', key: 'soldCount', type: 'number' },
  rating: { sql: 'p.rating', key: 'rating', type: 'number' },
  danhgia: { sql: 'p.rating', key: 'rating', type: 'number' },
  danh_gia: { sql: 'p.rating', key: 'rating', type: 'number' },
  categoryid: { sql: 'p.category_id', key: 'categoryId', type: 'string' },
  danhmuc: { sql: 'p.category_id', key: 'categoryId', type: 'string' },
};

function tokenize(input) {
  const tokens = [];
  let i = 0;
  const s = String(input || '').trim();

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')' });
      i++;
      continue;
    }
    if (s.slice(i, i + 2) === '&&') {
      tokens.push({ type: 'AND', value: 'AND' });
      i += 2;
      continue;
    }
    if (s.slice(i, i + 2) === '||') {
      tokens.push({ type: 'OR', value: 'OR' });
      i += 2;
      continue;
    }
    if (['<=', '>=', '!=', '<>'].includes(s.slice(i, i + 2))) {
      tokens.push({ type: 'OP', value: s.slice(i, i + 2) === '<>' ? '!=' : s.slice(i, i + 2) });
      i += 2;
      continue;
    }
    if (['<', '>', '='].includes(ch)) {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i++;
      let val = '';
      while (i < s.length && s[i] !== quote) {
        val += s[i];
        i++;
      }
      if (i < s.length && s[i] === quote) i++;
      tokens.push({ type: 'WORD', value: val, quoted: true });
      continue;
    }

    let word = '';
    while (i < s.length && !/[\s()<>!=&|]/.test(s[i])) {
      word += s[i];
      i++;
    }
    const upper = word.toUpperCase();
    if (upper === 'AND') {
      tokens.push({ type: 'AND', value: 'AND' });
    } else if (upper === 'OR') {
      tokens.push({ type: 'OR', value: 'OR' });
    } else if (upper === 'LIKE' || upper === 'CONTAINS' || upper === 'CHUA') {
      tokens.push({ type: 'OP', value: 'LIKE' });
    } else {
      tokens.push({ type: 'WORD', value: word, quoted: false });
    }
  }

  return tokens;
}

export function hasStructuredExpression(input) {
  const tokens = tokenize(input);
  return tokens.some((t) => t.type === 'OP' || t.type === 'AND' || t.type === 'OR');
}

export function parseSearchExpression(input, fieldMap) {
  const tokens = tokenize(input);
  let pos = 0;

  const peek = () => tokens[pos] || null;
  const consume = () => tokens[pos++];

  function parseOr() {
    let left = parseAnd();
    while (peek() && peek().type === 'OR') {
      consume();
      const right = parseAnd();
      left = { nodeType: 'OR', left, right };
    }
    return left;
  }

  function parseAnd() {
    let left = parsePrimary();
    while (peek() && peek().type === 'AND') {
      consume();
      const right = parsePrimary();
      left = { nodeType: 'AND', left, right };
    }
    return left;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) {
      throw new Error('Biểu thức tìm kiếm chưa hoàn chỉnh');
    }
    if (tok.type === 'LPAREN') {
      consume();
      const expr = parseOr();
      if (!peek() || peek().type !== 'RPAREN') {
        throw new Error('Thiếu dấu đóng ngoặc ")"');
      }
      consume();
      return expr;
    }

    if (tok.type !== 'WORD') {
      throw new Error(`Không mong đợi "${tok.value}" trong biểu thức tìm kiếm`);
    }
    const fieldToken = consume();
    const fieldKey = fieldToken.value.toLowerCase();
    const fieldDef = fieldMap[fieldKey];
    if (!fieldDef) {
      throw new Error(`Trường lọc "${fieldToken.value}" không hợp lệ`);
    }

    const opToken = peek();
    if (!opToken || opToken.type !== 'OP') {
      throw new Error(`Thiếu toán tử (<, >, <=, >=, =, LIKE) sau "${fieldToken.value}"`);
    }
    consume();

    const valToken = peek();
    if (!valToken || valToken.type !== 'WORD') {
      throw new Error(`Thiếu giá trị so sánh sau "${fieldToken.value} ${opToken.value}"`);
    }
    consume();

    let rawVal = valToken.value;
    if (fieldDef.type === 'number') {
      const numVal = Number(rawVal);
      if (Number.isNaN(numVal)) {
        throw new Error(`Giá trị "${rawVal}" cho trường số "${fieldToken.value}" phải là số`);
      }
      rawVal = numVal;
    }

    return {
      nodeType: 'COND',
      fieldDef,
      op: opToken.value,
      value: rawVal,
    };
  }

  const ast = parseOr();
  if (pos < tokens.length) {
    throw new Error(`Cú pháp thừa tại "${tokens[pos].value}"`);
  }
  return ast;
}

export function compileAstToSQL(ast, params = []) {
  if (!ast) return { sql: '', params };

  if (ast.nodeType === 'AND' || ast.nodeType === 'OR') {
    const left = compileAstToSQL(ast.left, params);
    const right = compileAstToSQL(ast.right, params);
    return {
      sql: `(${left.sql} ${ast.nodeType} ${right.sql})`,
      params,
    };
  }

  if (ast.nodeType === 'COND') {
    const col = ast.fieldDef.sql;
    if (ast.op === 'LIKE') {
      params.push(`%${ast.value}%`);
      return { sql: `LOWER(${col}) LIKE LOWER(?)`, params };
    }
    if (ast.fieldDef.type === 'string' && (ast.op === '=' || ast.op === '!=')) {
      params.push(String(ast.value));
      return { sql: `LOWER(${col}) ${ast.op} LOWER(?)`, params };
    }
    params.push(ast.value);
    return { sql: `${col} ${ast.op} ?`, params };
  }

  return { sql: '', params };
}

export function compileOrderSearchToSQL(expression) {
  const ast = parseSearchExpression(expression, ORDER_FIELD_MAP);
  return compileAstToSQL(ast, []);
}

export function compileProductSearchToSQL(expression) {
  const ast = parseSearchExpression(expression, PRODUCT_FIELD_MAP);
  return compileAstToSQL(ast, []);
}
