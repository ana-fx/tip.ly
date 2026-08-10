'use server'

import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export type CompleteRegistrationState = {
  error?: string
  username?: string
}

const API_URL = process.env.API_URL ?? 'http://localhost:8080'

// Langkah 2: dari link yang dikirim ke email, user melengkapi akun dengan
// username + kata sandi. Token yang dipakai untuk memverifikasi email
// dikirim lewat hidden field, bukan diketik oleh user.
export async function completeRegistration(
  _prevState: CompleteRegistrationState,
  formData: FormData
): Promise<CompleteRegistrationState> {
  const token = formData.get('token')
  const username = formData.get('username')
  const password = formData.get('password')
  const confirmPassword = formData.get('confirmPassword')

  if (
    typeof token !== 'string' ||
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    typeof confirmPassword !== 'string' ||
    !token ||
    !username ||
    !password
  ) {
    return {
      error: 'Semua field wajib diisi.',
      username: typeof username === 'string' ? username : undefined,
    }
  }

  if (password.length < 8) {
    return { error: 'Kata sandi minimal 8 karakter.', username }
  }

  if (password !== confirmPassword) {
    return { error: 'Konfirmasi kata sandi tidak cocok.', username }
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/api/auth/register-complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, username, password }),
    })
  } catch {
    return { error: 'Tidak bisa terhubung ke server. Coba lagi nanti.', username }
  }

  if (!response.ok) {
    if (response.status === 409) {
      return { error: 'Username sudah dipakai.', username }
    }
    if (response.status === 400) {
      return { error: 'Link tidak valid atau sudah kedaluwarsa.', username }
    }
    return { error: 'Gagal membuat akun. Coba lagi.', username }
  }

  const { token: sessionToken } = (await response.json()) as { token: string }

  // Foto profil bersifat opsional — kalau user tidak pilih file, atau upload-nya
  // gagal, tetap lanjutkan proses pendaftaran tanpa menganggapnya error fatal.
  const avatar = formData.get('avatar')
  if (avatar instanceof File && avatar.size > 0) {
    try {
      const avatarForm = new FormData()
      avatarForm.set('avatar', avatar)
      await fetch(`${API_URL}/api/me/avatar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${sessionToken}` },
        body: avatarForm,
      })
    } catch {
      // Diamkan saja — foto profil opsional, jangan blokir pendaftaran.
    }
  }

  const cookieStore = await cookies()
  cookieStore.set('session', sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })

  redirect('/dashboard')
}
