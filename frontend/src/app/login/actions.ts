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
    return { error: 'Email dan kata sandi wajib diisi.', email: typeof email === 'string' ? email : undefined }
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
      return { error: 'Email atau kata sandi salah.', email }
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

export type RegisterInitState = {
  error?: string
  email?: string
  sent?: boolean
}

// Langkah 1 dari pendaftaran: user hanya masukkan email, lalu backend
// mengirim link verifikasi. Akun baru benar-benar dibuat di /register/complete
// setelah link itu diklik.
export async function registerInit(
  _prevState: RegisterInitState,
  formData: FormData
): Promise<RegisterInitState> {
  const email = formData.get('email')

  if (typeof email !== 'string' || !email) {
    return { error: 'Email wajib diisi.' }
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/api/auth/register-init`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
  } catch {
    return { error: 'Tidak bisa terhubung ke server. Coba lagi nanti.', email }
  }

  if (!response.ok) {
    if (response.status === 409) {
      return { error: 'Email sudah terdaftar.', email }
    }
    return { error: 'Gagal mengirim email verifikasi. Coba lagi.', email }
  }

  return { email, sent: true }
}
