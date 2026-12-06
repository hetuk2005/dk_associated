import { beginLoading } from './loadingStore';
/**
 * MERN-Compatible API Client
 * ------------------------------------------------------------
 * Currently runs against seeded mock data + localStorage when
 * VITE_USE_MOCK !== 'false'. To connect an Express + MongoDB
 * backend later, set VITE_USE_MOCK=false and VITE_API_BASE_URL
 * in your .env file without changing any UI component.
 */

const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  useMock: import.meta.env.VITE_USE_MOCK === 'true',
};

export function getApiConfig() {
  return API_CONFIG;
}

export async function request(endpoint, options = {}, mockHandler = null) {
  const finish = beginLoading();
  try { return await performRequest(endpoint, options, mockHandler); }
  finally { finish(); }
}

async function performRequest(endpoint, options = {}, mockHandler = null) {
  if (API_CONFIG.useMock && typeof mockHandler === 'function') {
    // Simulate realistic network latency for authentic loading states
    await new Promise((resolve) => setTimeout(resolve, 160));
    return mockHandler();
  }

  let token;
  try { token = localStorage.getItem('dk_associated_auth_token'); } catch { /* Storage is optional. */ }
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try { response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
    ...options,
    headers,
    signal: options.signal || AbortSignal.timeout(20000),
  }); } catch {
    throw new Error('Unable to reach the chambers desk. Please try again or call +91 70522 22205.');
  }

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'Invalid server response',
  }));

  if (!response.ok) {
    throw new Error(payload.message || `HTTP Error ${response.status}`);
  }

  return payload;
}
