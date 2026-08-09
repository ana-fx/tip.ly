'use server'

import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export type LoginState = {
  error?: string
  email?: string
}

const API_URL = process.env.API_URL ?? 'http://localhost:8080'

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = formData.get('email')
  const password = formData.get('password')

  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return { error: 'Email dan password wajib diisi.', email: typeof email === 'string' ? email : undefined }
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
  } catch {
    return { error: 'Tidak bisa terhubung ke server. Coba lagi nanti.', email }
  }

  if (!response.ok) {
    if (response.status === 401) {
      return { error: 'Email atau password salah.', email }
    }
    return { error: 'Terjadi kesalahan saat login. Coba lagi.', email }
  }

  const { token } = (await response.json()) as { token: string }

  const cookieStore = await cookies()
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })

  redirect('/dashboard')
}

export type RegisterState = {
  error?: string
  username?: string
  email?: string
}

export async function register(
  _prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const username = formData.get('username')
  const email = formData.get('email')
  const password = formData.get('password')

  if (
    typeof username !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !username ||
    !email ||
    !password
  ) {
    return {
      error: 'Semua field wajib diisi.',
      username: typeof username === 'string' ? username : undefined,
      email: typeof email === 'string' ? email : undefined,
    }
  }

  if (password.length < 8) {
    return { error: 'Password minimal 8 karakter.', username, email }
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Form ini belum punya field nama tampilan terpisah, jadi username dipakai juga sebagai displayName.
      body: JSON.stringify({ username, displayName: username, email, password }),
    })
  } catch {
    return { error: 'Tidak bisa terhubung ke server. Coba lagi nanti.', username, email }
  }

  if (!response.ok) {
    if (response.status === 409) {
      return { error: 'Username atau email sudah dipakai.', username, email }
    }
    return { error: 'Gagal membuat akun. Coba lagi.', username, email }
  }

  const { token } = (await response.json()) as { token: string }

  const cookieStore = await cookies()
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })

  redirect('/dashboard')
}
