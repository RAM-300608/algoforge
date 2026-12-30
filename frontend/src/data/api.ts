const base = import.meta.env.VITE_API_URL || 'http://localhost:8000'
export const getToken = () => { try { return localStorage.getItem('algoforge-token') } catch { return null } }
export const setToken = (t: string | null) => { try { t ? localStorage.setItem('algoforge-token', t) : localStorage.removeItem('algoforge-token') } catch { /* storage blocked */ } }

export async function api(path: string, body?: unknown) {
  const token = getToken()
  const res = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => { throw new Error('Can’t reach the server. Is the backend running?') })
  const data = await res.json()
  if (!res.ok) {
    if (res.status === 401 && token) setToken(null)
    throw new Error(typeof data.detail === 'string' ? data.detail : 'Check what you entered. Passwords need at least 8 characters.')
  }
  return data
}
