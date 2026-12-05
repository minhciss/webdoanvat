import * as authService from '../services/authService.js';

export const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    return res.json({
      success: true,
      message: 'Đăng nhập thành công',
      token: result.token,
      user: result.user,
    });
  } catch (err) {
    next(err);
  }
};

export const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    return res.status(201).json({
      success: true,
      message: 'Đăng ký tài khoản thành công',
      token: result.token,
      user: result.user,
    });
  } catch (err) {
    next(err);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user.id);
    return res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await authService.updateProfile(req.user.id, req.body);
    return res.json({ success: true, message: 'Cập nhật hồ sơ thành công', user });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    await authService.changePassword(req.user.id, req.body);
    return res.json({ success: true, message: 'Đổi mật khẩu thành công' });
  } catch (err) {
    next(err);
  }
};
