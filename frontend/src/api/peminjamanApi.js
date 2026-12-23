import { apiRequest } from './client';

export function createPeminjaman(payload) {
  return apiRequest('/peminjaman', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getMyPeminjaman() {
  return apiRequest('/peminjaman/saya');
}

export function getAllPeminjamanAdmin(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set('q', params.q);
  if (params.status) searchParams.set('status', params.status);
  if (params.kondisiKembali) searchParams.set('kondisiKembali', params.kondisiKembali);

  const qs = searchParams.toString();
  return apiRequest(`/peminjaman${qs ? `?${qs}` : ''}`);
}

export function kembalikanPeminjaman(id, payload = {}) {
  return apiRequest(`/peminjaman/${id}/kembali`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
