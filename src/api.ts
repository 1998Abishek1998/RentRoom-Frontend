import store from './store'
import { LOG_OUT } from './redux/actions/Auth/actionTypes'

const base = import.meta.env.VITE_API_URL ?? '/api'

// Sends JSON (POST when there is a body, unless method says otherwise) with the saved token, and returns the parsed response.
// Throws with the server's message on any non-2xx; a 401 also logs the user out.
export async function api<T = any>(path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST'): Promise<T> {
  const { token } = store.getState().auth
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (res.status === 401) store.dispatch({ type: LOG_OUT, payload: null })
  if (!res.ok) throw new Error(json.message ?? `Request failed (${res.status})`)
  return json
}

// Uploads a room photo straight to Cloudinary with a signature from the API, then saves it on the room; returns its URL
export async function uploadRoomPhoto(roomId: string | number, file: File): Promise<string> {
  const { data } = await api<{ data: { uploadUrl: string; fields: Record<string, string | number> } }>(`/room/${roomId}/photo`, {})
  const form = new FormData()
  for (const [k, v] of Object.entries(data.fields)) form.append(k, String(v))
  form.append('file', file)
  const res = await fetch(data.uploadUrl, { method: 'POST', body: form })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error?.message ?? `Upload failed (${res.status})`)
  await api(`/room/${roomId}`, { images: json.secure_url }, 'PUT')
  return json.secure_url
}
