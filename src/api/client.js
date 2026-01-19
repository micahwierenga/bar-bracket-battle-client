const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.0.6:8080';

let getToken = () => null;

export const setTokenGetter = (getter) => {
  getToken = getter;
};

const request = async (endpoint, options = {}) => {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  console.log(`[API] ${options.method || 'GET'} ${endpoint}`);
  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    console.log(`[API] Error ${response.status}:`, error);
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
};

export const api = {
  auth: {
    register: (idToken, role) =>
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ id_token: idToken, role }),
      }),
    login: (idToken) =>
      request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ id_token: idToken }),
      }),
  },

  tournaments: {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/api/tournaments${query ? `?${query}` : ''}`);
    },
    get: (id) => request(`/api/tournaments/${id}`),
    getBracket: (id) => request(`/api/tournaments/${id}/bracket`),
  },

  matchups: {
    get: (tournamentId, matchupId) =>
      request(`/api/tournaments/${tournamentId}/matchups/${matchupId}`),
    vote: (matchupId, barId) =>
      request(`/api/matchups/${matchupId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ bar_id: barId }),
      }),
    getResults: (matchupId) => request(`/api/matchups/${matchupId}/results`),
  },

  bars: {
    get: (id) => request(`/api/bars/${id}`),
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/api/bars${query ? `?${query}` : ''}`);
    },
    getMyBars: () => request('/api/bars/mine'),
    create: (barData) =>
      request('/api/bars', {
        method: 'POST',
        body: JSON.stringify(barData),
      }),
    update: (id, barData) =>
      request(`/api/bars/${id}`, {
        method: 'PUT',
        body: JSON.stringify(barData),
      }),
    delete: (id) =>
      request(`/api/bars/${id}`, {
        method: 'DELETE',
      }),
    // Admin endpoints
    getPending: () => request('/api/bars?status=pending'),
    approve: (id) =>
      request(`/api/bars/${id}/approve`, {
        method: 'POST',
      }),
    reject: (id, reason) =>
      request(`/api/bars/${id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }),
  },

  users: {
    getProfile: () => request('/api/profile'),
    getStats: () => request('/api/stats/mine'),
    updatePushToken: (pushToken) =>
      request('/api/profile/push-token', {
        method: 'PUT',
        body: JSON.stringify({ push_token: pushToken }),
      }),
  },
};

export default api;
