import { verifyToken } from '../utils/authUtils.js';

export function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

export function optionalAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (token) {
    const decoded = verifyToken(token);
    if (decoded) {
      req.user = decoded;
    }
  }
  next();
}

export function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại!',
    });
  }
  req.user = decoded;
  next();
}

export function requireAdmin(req, res, next) {
  const token = extractBearerToken(req);
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: 'Yêu cầu đăng nhập tài khoản Quản trị viên (Admin) để truy cập!',
    });
  }
  if (!['admin', 'staff'].includes(decoded.role)) {
    return res.status(403).json({
      success: false,
      message: 'Bạn không có quyền Quản trị viên để thực hiện thao tác này!',
    });
  }
  req.user = decoded;
  next();
}
