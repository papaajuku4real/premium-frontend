const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'
const TOKEN_KEY = 'apex_principal_token'

export function hasPrincipalSession() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return false
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export function clearPrincipalSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem('apex_principal_session') // old client-only flag
}

export async function principalLogin(username: string, password: string) {
  const res  = await fetch(`${API_BASE}/auth/principal/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  const json = await res.json()
  if (!json.success) throw new Error(json.message ?? 'Login failed.')
  localStorage.setItem(TOKEN_KEY, json.data.token)
}

// GET when no body is given, otherwise POST. An expired or rejected token sends the user to log in again.
export async function principalFetch(path: string, body?: unknown) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY) ?? ''}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (res.status === 401 || res.status === 403) {
    clearPrincipalSession()
    window.location.assign('/principal/login')
  }
  return res
}
