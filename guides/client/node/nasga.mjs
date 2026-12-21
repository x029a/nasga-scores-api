// A small client for the NASGA Scores API. No packages needed.
const BASE_URL = process.env.NASGA_API_URL ?? 'https://nasgascores.com';

export class NasgaError extends Error {
  constructor(status, message, body, requestId) {
    super(`${status}: ${message}${requestId ? ` (request ${requestId})` : ''}`);
    this.status = status;
    this.body = body ?? {};
    this.requestId = requestId;
  }
}

async function call(method, path, body) {
  const headers = {};
  if (process.env.NASGA_API_KEY) headers['X-Api-Key'] = process.env.NASGA_API_KEY;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  // Only a GET is safe to repeat: a repeated POST could create a second game.
  const attempts = method === 'GET' ? 3 : 1;
  let res;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    res = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
    if (!(res.status === 429 || res.status >= 500) || attempt === attempts) break;
    const seconds = Number(res.headers.get('Retry-After')) || 2 ** attempt;
    await res.body?.cancel();
    await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
  }

  const requestId = res.headers.get('X-Request-Id');
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new NasgaError(res.status, data?.message ?? res.statusText, data, requestId);
  if (data === null) throw new NasgaError(res.status, `${path} didn't answer with JSON. Is the path right?`, null, requestId);
  return data;
}

export const get = (path, params = {}) => {
  const query = new URLSearchParams(params).toString();
  return call('GET', query ? `${path}?${query}` : path);
};
export const post = (path, body) => call('POST', path, body);
export const put = (path, body) => call('PUT', path, body);
