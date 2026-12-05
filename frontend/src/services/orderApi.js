/**
 * Dịch vụ kết nối API Đơn Hàng giữa App Mobile / Web với Backend Express.
 * Nếu Backend chưa bật hoặc mất mạng, các hàm trả về null để app vẫn chạy bình thường bằng localStorage.
 */

const STORAGE_KEY = 'anvat_server_url';
const DEFAULT_MOBILE_SERVER_URL = 'http://192.168.31.239:5000';

export function getServerUrl() {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
  if (saved && saved.trim()) {
    return saved.trim().replace(/\/+$/, '');
  }
  if (import.meta.env.VITE_MOBILE_APP === 'true') {
    return DEFAULT_MOBILE_SERVER_URL;
  }
  const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
  return `http://${host}:5000`;
}

export function setServerUrl(url) {
  const clean = (url || '').trim().replace(/\/+$/, '');
  if (!clean) {
    localStorage.removeItem(STORAGE_KEY);
    return getServerUrl();
  }
  const normalized = clean.startsWith('http://') || clean.startsWith('https://') ? clean : `http://${clean}`;
  localStorage.setItem(STORAGE_KEY, normalized);
  return normalized;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 3000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function checkServerHealth(customUrl) {
  try {
    const baseUrl = (customUrl || getServerUrl()).trim().replace(/\/+$/, '');
    const res = await fetchWithTimeout(`${baseUrl}/api/health`);
    if (!res.ok) return false;
    const json = await res.json();
    return json?.status === 'OK';
  } catch {
    return false;
  }
}

export async function fetchOrdersFromServer() {
  try {
    const res = await fetchWithTimeout(`${getServerUrl()}/api/orders`);
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success && Array.isArray(json.data) ? json.data : null;
  } catch {
    return null;
  }
}

export async function createOrderOnServer(order) {
  try {
    const res = await fetchWithTimeout(`${getServerUrl()}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function updateOrderStatusOnServer(orderId, status, paymentStatus) {
  try {
    const res = await fetchWithTimeout(`${getServerUrl()}/api/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, paymentStatus }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success ? json.data : null;
  } catch {
    return null;
  }
}
