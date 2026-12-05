/**
 * Bộ phân tích biểu thức tìm kiếm nâng cao phía Frontend (đồng bộ cú pháp với Backend SQL)
 * Hỗ trợ: AND, OR, &&, ||, <, >, <=, >=, =, !=, LIKE, dấu ngoặc ()
 */

export const ORDER_EXPRESSION_FIELDS = {
  id: { key: 'id', type: 'string' },
  ma: { key: 'id', type: 'string' },
  madon: { key: 'id', type: 'string' },
  ma_don: { key: 'id', type: 'string' },
  customername: { key: 'customerName', type: 'string' },
  ten: { key: 'customerName', type: 'string' },
  khachhang: { key: 'customerName', type: 'string' },
  khach_hang: { key: 'customerName', type: 'string' },
  customerphone: { key: 'customerPhone', type: 'string' },
  sdt: { key: 'customerPhone', type: 'string' },
  phone: { key: 'customerPhone', type: 'string' },
  totalamount: { key: 'totalAmount', type: 'number' },
  tongtien: { key: 'totalAmount', type: 'number' },
  tong_tien: { key: 'totalAmount', type: 'number' },
  gia: { key: 'totalAmount', type: 'number' },
  shippingfee: { key: 'shippingFee', type: 'number' },
  phiship: { key: 'shippingFee', type: 'number' },
  phi_ship: { key: 'shippingFee', type: 'number' },
  discountamount: { key: 'discountAmount', type: 'number' },
  giamgia: { key: 'discountAmount', type: 'number' },
  giam_gia: { key: 'discountAmount', type: 'number' },
  status: { key: 'status', type: 'string' },
  trangthai: { key: 'status', type: 'string' },
  trang_thai: { key: 'status', type: 'string' },
  paymentmethod: { key: 'paymentMethod', type: 'string' },
  thanhtoan: { key: 'paymentMethod', type: 'string' },
  thanh_toan: { key: 'paymentMethod', type: 'string' },
  paymentstatus: { key: 'paymentStatus', type: 'string' },
  orderdate: { key: 'orderDate', type: 'string' },
  ngay: { key: 'orderDate', type: 'string' },
  ngay_dat: { key: 'orderDate', type: 'string' },
  itemcount: { key: 'itemCount', type: 'number' },
  somon: { key: 'itemCount', type: 'number' },
};

export const PRODUCT_EXPRESSION_FIELDS = {
  id: { key: 'id', type: 'string' },
  ma: { key: 'id', type: 'string' },
  name: { key: 'name', type: 'string' },
  ten: { key: 'name', type: 'string' },
  price: { key: 'price', type: 'number' },
  gia: { key: 'price', type: 'number' },
  originalprice: { key: 'originalPrice', type: 'number' },
  giagoc: { key: 'originalPrice', type: 'number' },
  discountpercent: { key: 'discountPercent', type: 'number' },
  khuyenmai: { key: 'discountPercent', type: 'number' },
  khuyen_mai: { key: 'discountPercent', type: 'number' },
  stock: { key: 'stock', type: 'number' },
  tonkho: { key: 'stock', type: 'number' },
  ton: { key: 'stock', type: 'number' },
  soldcount: { key: 'soldCount', type: 'number' },
  daban: { key: 'soldCount', type: 'number' },
  rating: { key: 'rating', type: 'number' },
  danhgia: { key: 'rating', type: 'number' },
  danh_gia: { key: 'rating', type: 'number' },
  categoryid: { key: 'categoryId', type: 'string' },
  danhmuc: { key: 'categoryId', type: 'string' },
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
      tokens.push({ type: 'WORD', value: val });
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
      tokens.push({ type: 'WORD', value: word });
    }
  }

  return tokens;
}

export function hasStructuredQuery(input) {
  const tokens = tokenize(input);
  return tokens.some((t) => t.type === 'OP' || t.type === 'AND' || t.type === 'OR');
}

export function buildAst(input, fieldMap) {
  const tokens = tokenize(input);
  let pos = 0;
  const peek = () => tokens[pos] || null;
  const consume = () => tokens[pos++];

  function parseOr() {
    let left = parseAnd();
    while (peek() && peek().type === 'OR') {
      consume();
      left = { nodeType: 'OR', left, right: parseAnd() };
    }
    return left;
  }

  function parseAnd() {
    let left = parsePrimary();
    while (peek() && peek().type === 'AND') {
      consume();
      left = { nodeType: 'AND', left, right: parsePrimary() };
    }
    return left;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error('Biểu thức chưa hoàn chỉnh');
    if (tok.type === 'LPAREN') {
      consume();
      const expr = parseOr();
      if (!peek() || peek().type !== 'RPAREN') throw new Error('Thiếu dấu ngoặc đóng ")"');
      consume();
      return expr;
    }
    if (tok.type !== 'WORD') throw new Error(`Không mong đợi "${tok.value}"`);
    const fieldTok = consume();
    const def = fieldMap[fieldTok.value.toLowerCase()];
    if (!def) throw new Error(`Trường "${fieldTok.value}" không tồn tại`);
    const opTok = peek();
    if (!opTok || opTok.type !== 'OP') throw new Error(`Thiếu toán tử sau "${fieldTok.value}"`);
    consume();
    const valTok = peek();
    if (!valTok || valTok.type !== 'WORD') throw new Error(`Thiếu giá trị sau "${opTok.value}"`);
    consume();
    const val = def.type === 'number' ? Number(valTok.value) : valTok.value;
    if (def.type === 'number' && Number.isNaN(val)) {
      throw new Error(`Giá trị "${valTok.value}" phải là số`);
    }
    return { nodeType: 'COND', def, op: opTok.value, val };
  }

  const ast = parseOr();
  if (pos < tokens.length) throw new Error(`Dư ký tự tại "${tokens[pos].value}"`);
  return ast;
}

export function evalAstOnRecord(ast, record) {
  if (!ast) return true;
  if (ast.nodeType === 'AND') return evalAstOnRecord(ast.left, record) && evalAstOnRecord(ast.right, record);
  if (ast.nodeType === 'OR') return evalAstOnRecord(ast.left, record) || evalAstOnRecord(ast.right, record);

  const raw =
    ast.def.key === 'itemCount'
      ? (record.items || []).reduce((s, it) => s + (Number(it.quantity) || 0), 0)
      : record[ast.def.key];

  if (ast.def.type === 'number') {
    const leftNum = Number(raw) || 0;
    const rightNum = Number(ast.val);
    if (ast.op === '=') return leftNum === rightNum;
    if (ast.op === '!=') return leftNum !== rightNum;
    if (ast.op === '>') return leftNum > rightNum;
    if (ast.op === '<') return leftNum < rightNum;
    if (ast.op === '>=') return leftNum >= rightNum;
    if (ast.op === '<=') return leftNum <= rightNum;
    return false;
  }

  const leftStr = String(raw ?? '').toLowerCase();
  const rightStr = String(ast.val ?? '').toLowerCase();
  if (ast.op === 'LIKE') return leftStr.includes(rightStr);
  if (ast.op === '=') return leftStr === rightStr;
  if (ast.op === '!=') return leftStr !== rightStr;
  if (ast.op === '>') return leftStr > rightStr;
  if (ast.op === '<') return leftStr < rightStr;
  if (ast.op === '>=') return leftStr >= rightStr;
  if (ast.op === '<=') return leftStr <= rightStr;
  return false;
}

/**
 * Chuyển danh sách điều kiện dạng bảng sang chuỗi biểu thức chuẩn SQL-like (AND / OR / < / > / <= / >=)
 */
export function buildExpressionFromRules(rules) {
  const valid = (rules || []).filter(
    (r) => r.field && r.operator && String(r.value ?? '').trim() !== ''
  );
  if (valid.length === 0) return '';

  return valid
    .map((r, idx) => {
      const needsQuotes =
        r.fieldType === 'string' && /[\s]/.test(String(r.value).trim());
      const formattedVal = needsQuotes
        ? `"${String(r.value).trim()}"`
        : String(r.value).trim();
      const clause = `${r.field} ${r.operator} ${formattedVal}`;
      if (idx === 0) return clause;
      return `${r.logic === 'OR' ? 'OR' : 'AND'} ${clause}`;
    })
    .join(' ');
}
