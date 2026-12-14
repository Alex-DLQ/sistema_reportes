const API_URL = import.meta.env.VITE_API_URL || '';

export function mediaUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_URL}${url}`;
}

export async function api(path, { method = 'GET', body, form, token } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) {
    payload = form;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new Error('No se pudo contactar al servidor. ¿Está corriendo la API en el puerto 4000?');
  }

  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: 'Respuesta inválida del servidor' };
    }
  }

  if (!response.ok) {
    throw new Error(data.error || 'No se pudo completar la operación');
  }
  return data;
}
