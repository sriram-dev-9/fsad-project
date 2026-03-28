import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ── Scripts ───────────────────────────────────────────────
export const scriptAPI = {
  getAll:    ()           => api.get('/scripts'),
  getById:   (id)         => api.get(`/scripts/${id}`),
  search:    (title)      => api.get(`/scripts/search?title=${title}`),
  create:    (data)       => api.post('/scripts', data),
  update:    (id, data)   => api.put(`/scripts/${id}`, data),
  delete:    (id)         => api.delete(`/scripts/${id}`),
};

// ── Characters ────────────────────────────────────────────
export const characterAPI = {
  getAll:         ()              => api.get('/characters'),
  getByScript:    (scriptId)      => api.get(`/characters/script/${scriptId}`),
  getById:        (id)            => api.get(`/characters/${id}`),
  create:         (data, scriptId) => api.post(`/characters?scriptId=${scriptId}`, data),
  update:         (id, data)      => api.put(`/characters/${id}`, data),
  delete:         (id)            => api.delete(`/characters/${id}`),
};

// ── Role Assignments ──────────────────────────────────────
export const roleAPI = {
  getAll:       ()                          => api.get('/roles'),
  getByScript:  (scriptId)                  => api.get(`/roles/script/${scriptId}`),
  getById:      (id)                        => api.get(`/roles/${id}`),
  create:       (data, characterId, scriptId) =>
    api.post(`/roles?characterId=${characterId}&scriptId=${scriptId}`, data),
  update:       (id, data)                  => api.put(`/roles/${id}`, data),
  delete:       (id)                        => api.delete(`/roles/${id}`),
};

export default api;
