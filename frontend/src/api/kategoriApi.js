import { apiRequest } from './client';

export function getAllKategori() {
  return apiRequest('/kategori');
}

export function getKategoriById(id) {
  return apiRequest(`/kategori/${id}`);
}

export function createKategori(payload) {
  return apiRequest('/kategori', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateKategori(id, payload) {
  return apiRequest(`/kategori/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteKategori(id) {
  return apiRequest(`/kategori/${id}`, {
    method: 'DELETE',
  });
}
