function getApiBase() {
  if (import.meta.env?.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '');
  }
  if (import.meta.env?.VITE_MOBILE_APP === 'true') {
    try {
      const saved = localStorage.getItem('anvat_server_url');
      if (saved && saved.trim()) {
        return `${saved.trim().replace(/\/+$/, '')}/api`;
      }
    } catch {
      // ignore storage errors
    }
    return 'http://192.168.31.239:5000/api';
  }
  return '/api';
}

const TOKEN_KEY = 'anvat_token';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${getApiBase()}${path}`, {
      ...options,
      headers,
    });
  } catch {
    const err = new Error(
      'Không thể kết nối máy chủ Backend API (http://localhost:5000). Vui lòng kiểm tra Backend & MySQL!'
    );
    err.isNetworkError = true;
    throw err;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || (payload && payload.success === false)) {
    const msg = payload?.message || `Lỗi máy chủ (${response.status})`;
    const err = new Error(msg);
    err.status = response.status;
    err.payload = payload;
    throw err;
  }

  return payload;
}

export const api = {
  health: () => request('/health'),

  auth: {
    login: (body) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    register: (body) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    profile: () => request('/auth/profile'),
    updateProfile: (body) =>
      request('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
    changePassword: (body) =>
      request('/auth/change-password', { method: 'POST', body: JSON.stringify(body) }),
  },

  products: {
    list: (params = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
      ).toString();
      return request(`/products${qs ? `?${qs}` : ''}`);
    },
    categories: () => request('/products/categories'),
    create: (body) =>
      request('/products', { method: 'POST', body: JSON.stringify(body) }),
    importBulk: (products) =>
      request('/products/import', {
        method: 'POST',
        body: JSON.stringify({ products }),
      }),
    update: (id, body) =>
      request(`/products/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    toggleStatus: (id) =>
      request(`/products/${encodeURIComponent(id)}/toggle-status`, {
        method: 'PATCH',
      }),
    remove: (id) =>
      request(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  },

  orders: {
    list: (params = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
      ).toString();
      return request(`/orders${qs ? `?${qs}` : ''}`);
    },
    getById: (id) => request(`/orders/${encodeURIComponent(id)}`),
    create: (body) =>
      request('/orders', { method: 'POST', body: JSON.stringify(body) }),
    updateStatus: (id, body) =>
      request(`/orders/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    cancel: (id, reason) =>
      request(`/orders/${encodeURIComponent(id)}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }),
    reviewOrder: (id, body) =>
      request(`/orders/${encodeURIComponent(id)}/review`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },

  vouchers: {
    list: () => request('/vouchers'),
    check: (code, orderTotal) =>
      request('/vouchers/check', {
        method: 'POST',
        body: JSON.stringify({ code, orderTotal }),
      }),
    create: (body) =>
      request('/vouchers', { method: 'POST', body: JSON.stringify(body) }),
    remove: (code) =>
      request(`/vouchers/${encodeURIComponent(code)}`, { method: 'DELETE' }),
  },

  promotions: {
    getAll: () => request('/promotions'),
    addProductPromo: (body) =>
      request('/promotions/product', { method: 'POST', body: JSON.stringify(body) }),
    updateProductPromo: (id, body) =>
      request(`/promotions/product/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    toggleProductPromoStatus: (id) =>
      request(`/promotions/product/${encodeURIComponent(id)}/toggle`, {
        method: 'PATCH',
      }),
    deleteProductPromo: (id) =>
      request(`/promotions/product/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    toggleProductInPromo: (promoId, productId, body = {}) =>
      request(
        `/promotions/product/${encodeURIComponent(promoId)}/items/${encodeURIComponent(productId)}`,
        { method: 'POST', body: JSON.stringify(body) }
      ),
    upsertProductInPromo: (promoId, productId, body) =>
      request(
        `/promotions/product/${encodeURIComponent(promoId)}/items/${encodeURIComponent(productId)}`,
        { method: 'PUT', body: JSON.stringify(body) }
      ),
    removeProductFromPromo: (promoId, productId) =>
      request(
        `/promotions/product/${encodeURIComponent(promoId)}/items/${encodeURIComponent(productId)}`,
        { method: 'DELETE' }
      ),
    createInvoiceTier: (body) =>
      request('/promotions/tiers', { method: 'POST', body: JSON.stringify(body) }),
    updateInvoiceTier: (id, body) =>
      request(`/promotions/tiers/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    deleteInvoiceTier: (id) =>
      request(`/promotions/tiers/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    toggleInvoiceTier: (id) =>
      request(`/promotions/tiers/${encodeURIComponent(id)}/toggle`, {
        method: 'PATCH',
      }),
    createSingleUseCampaign: (body) =>
      request('/promotions/campaigns', { method: 'POST', body: JSON.stringify(body) }),
    toggleSingleUseCampaign: (id) =>
      request(`/promotions/campaigns/${encodeURIComponent(id)}/toggle`, {
        method: 'PATCH',
      }),
    deleteSingleUseCampaign: (id) =>
      request(`/promotions/campaigns/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    addSingleUseVoucher: (campaignId, body) =>
      request(`/promotions/campaigns/${encodeURIComponent(campaignId)}/vouchers`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    deleteSingleUseVoucher: (campaignId, code) =>
      request(
        `/promotions/campaigns/${encodeURIComponent(campaignId)}/vouchers/${encodeURIComponent(code)}`,
        { method: 'DELETE' }
      ),
    toggleSingleUseVoucher: (campaignId, code) =>
      request(
        `/promotions/campaigns/${encodeURIComponent(campaignId)}/vouchers/${encodeURIComponent(code)}/toggle`,
        { method: 'PATCH' }
      ),
  },

  customers: {
    list: () => request('/customers'),
    create: (body) =>
      request('/customers', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) =>
      request(`/customers/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    toggleStatus: (id) =>
      request(`/customers/${encodeURIComponent(id)}/toggle-status`, {
        method: 'PATCH',
      }),
    adjustPoints: (id, body) =>
      request(`/customers/${encodeURIComponent(id)}/points`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    remove: (id) =>
      request(`/customers/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  },

  reviews: {
    list: (productId = '') =>
      request(`/reviews${productId ? `?productId=${encodeURIComponent(productId)}` : ''}`),
    create: (body) =>
      request('/reviews', { method: 'POST', body: JSON.stringify(body) }),
    reply: (id, reply) =>
      request(`/reviews/${encodeURIComponent(id)}/reply`, {
        method: 'POST',
        body: JSON.stringify({ reply }),
      }),
    hide: (id) =>
      request(`/reviews/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  },

  reports: {
    dashboard: () => request('/admin/stats'),
    financial: (year = 2026) => request(`/admin/reports/financial?year=${year}`),
    period: (startDate, endDate) =>
      request(
        `/admin/reports/period?startDate=${encodeURIComponent(startDate || '')}&endDate=${encodeURIComponent(endDate || '')}`
      ),
    products: (mode = 'quarter', year = 2026, limit = 10) =>
      request(`/admin/reports/products?mode=${mode}&year=${year}&limit=${limit}`),
    auditLogs: (limit = 100) => request(`/admin/logs?limit=${limit}`),
  },
};
