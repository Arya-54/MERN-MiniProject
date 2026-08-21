import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const msg = err.response?.data?.message || 'Request failed';
    return Promise.reject(new Error(msg));
  },
);

export default api;

export async function apiGet(url, params) {
  const { data } = await api.get(url, { params });
  if (!data.success) throw new Error(data.message);
  return data.data;
}

export async function apiPost(url, body) {
  const { data } = await api.post(url, body);
  if (!data.success) throw new Error(data.message);
  return data.data;
}

export async function apiPut(url, body) {
  const { data } = await api.put(url, body);
  if (!data.success) throw new Error(data.message);
  return data.data;
}

export async function apiDelete(url) {
  const { data } = await api.delete(url);
  if (!data.success) throw new Error(data.message);
  return data.data;
}
