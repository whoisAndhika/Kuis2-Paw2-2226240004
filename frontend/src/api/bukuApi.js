import { apiRequest } from './client';

export function getApiInfo() {
  return apiRequest('/');
}

export function getAllBuku(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set('q', params.q);
  if (params.kondisi) searchParams.set('kondisi', params.kondisi);
  if (params.isbn) searchParams.set('isbn', params.isbn);
  if (params.judul) searchParams.set('judul', params.judul);
  if (params.kategoriId) searchParams.set('kategoriId', params.kategoriId);
  if (params.tersedia !== undefined && params.tersedia !== '') {
    searchParams.set('tersedia', params.tersedia);
  }
  if (params.sort) searchParams.set('sort', params.sort);

  const qs = searchParams.toString();
  return apiRequest(`/buku${qs ? `?${qs}` : ''}`);
}

export function getBukuById(id) {
  return apiRequest(`/buku/${id}`);
}

export function createBuku(payload) {
  return apiRequest('/buku', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBuku(id, payload) {
  return apiRequest(`/buku/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteBuku(id) {
  return apiRequest(`/buku/${id}`, {
    method: 'DELETE',
  });
}
