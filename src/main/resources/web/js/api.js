// Talks to the Java engine. Every cipher operation in the page runs in Java, not in the browser.

/** Fires a "status" event with {online, java, version} whenever the engine is reached or lost. */
export const engine = new EventTarget();

let online = null;

function report(isOnline, details = {}) {
  online = isOnline;
  engine.dispatchEvent(new CustomEvent('status', { detail: { online: isOnline, ...details } }));
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = 'GET', fields } = {}) {
  const options = { method, headers: { Accept: 'application/json' } };
  if (fields) {
    options.body = new URLSearchParams(Object.entries(fields).map(([key, value]) => [key, String(value)]));
  }

  let response;
  try {
    response = await fetch(path, options);
  } catch {
    report(false);
    throw new ApiError('The Java engine is not responding. Check that the server is still running, then try again.', 0);
  }

  const data = await response.json().catch(() => ({}));
  if (online !== true && path !== 'api/health') {
    health().catch(() => {});
  }
  if (!response.ok) {
    throw new ApiError(data.error || `The Java engine returned an error (${response.status}).`, response.status);
  }
  return data;
}

export async function health() {
  try {
    const data = await request('api/health');
    report(true, data);
    return data;
  } catch (error) {
    report(false);
    throw error;
  }
}

export const api = {
  health,
  encrypt: (text, shift) => request('api/encrypt', { method: 'POST', fields: { text, shift } }),
  decrypt: (text, shift) => request('api/decrypt', { method: 'POST', fields: { text, shift } }),
  analyse: (text) => request('api/analyse', { method: 'POST', fields: { text } }),
  challenge: (previous) => request(`api/challenge${previous == null ? '' : `?previous=${encodeURIComponent(previous)}`}`),
  check: (id, cipherText, shift) => request('api/challenge/check', { method: 'POST', fields: { id, cipherText, shift } }),
  hint: (id, cipherText) => request('api/challenge/hint', { method: 'POST', fields: { id, cipherText } }),
  reveal: (id, cipherText) => request('api/challenge/reveal', { method: 'POST', fields: { id, cipherText } }),
};

/**
 * Wraps an async function so only the latest call's result is used. Earlier calls that finish
 * late resolve to undefined instead of overwriting newer results.
 */
export function latestOnly(fn) {
  let latest = 0;
  return async (...args) => {
    const call = ++latest;
    const result = await fn(...args);
    return call === latest ? result : undefined;
  };
}
