import { cookies } from 'next/headers'
import { API_URL } from './api'

export type ActionResult = { ok: true } | { ok: false; error: string }

interface AuthedActionInit {
  method: string
  /** Plain object gets JSON-encoded; FormData is sent as-is (multipart). */
  body?: FormData | Record<string, unknown>
  /** Shown when the backend fails without its own {error} message. */
  defaultError: string
}

// Shared by every server action that just needs to forward an authenticated
// request to the backend and report success/failure — reads the session
// cookie, fetches with a Bearer token, and normalizes network/HTTP errors
// into one result shape so callers don't each re-implement this plumbing.
export async function authedAction(path: string, init: AuthedActionInit): Promise<ActionResult> {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value
  if (!token) {
    return { ok: false, error: 'Sesi kamu sudah berakhir. Masuk lagi.' }
  }

  const isJsonBody = init.body !== undefined && !(init.body instanceof FormData)

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: init.method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(isJsonBody ? { 'Content-Type': 'application/json' } : {}),
      },
      body: isJsonBody ? JSON.stringify(init.body) : (init.body as FormData | undefined),
    })
  } catch {
    return { ok: false, error: 'Tidak bisa terhubung ke server. Coba lagi nanti.' }
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    return { ok: false, error: body?.error ?? init.defaultError }
  }

  return { ok: true }
}
