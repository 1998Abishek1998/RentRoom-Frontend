import store from './store'
import { LOG_OUT } from './redux/actions/Auth/actionTypes'

const base = import.meta.env.VITE_API_URL ?? '/api'

// Sends JSON (POST when there is a body) with the saved token, and returns the parsed response.
// Throws with the server's message on any non-2xx; a 401 also logs the user out.
export async function api<T = any>(path: string, body?: unknown): Promise<T> {
  const { token } = store.getState().auth
  const res = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (res.status === 401) store.dispatch({ type: LOG_OUT, payload: null })
  if (!res.ok) throw new Error(json.message ?? `Request failed (${res.status})`)
  return json
}
