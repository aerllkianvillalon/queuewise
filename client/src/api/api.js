const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// The only place that talks to the server. Adds the token and reads errors.
export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  let response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token) window.dispatchEvent(new Event('logout'));
    throw new Error(data.message || 'Request failed.');
  }
  return data;
}
