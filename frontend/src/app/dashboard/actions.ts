'use server'

import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function logout() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
  redirect('/login')
}

export type UpdateAvatarState = {
  error?: string
  success?: boolean
}

const API_URL = process.env.API_URL ?? 'http://localhost:8080'
const MAX_AVATAR_BYTES = 2 * 1024 * 1024

export async function updateAvatar(
  _prevState: UpdateAvatarState,
  formData: FormData
): Promise<UpdateAvatarState> {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value
  if (!token) {
    return { error: 'Sesi kamu sudah berakhir. Masuk lagi.' }
  }

  const avatar = formData.get('avatar')
  if (!(avatar instanceof File) || avatar.size === 0) {
    return { error: 'Pilih foto dulu.' }
  }
  if (avatar.size > MAX_AVATAR_BYTES) {
    return { error: 'Ukuran file maksimal 2MB.' }
  }

  const avatarForm = new FormData()
  avatarForm.set('avatar', avatar)

  let response: Response
  try {
    response = await fetch(`${API_URL}/api/me/avatar`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: avatarForm,
    })
  } catch {
    return { error: 'Tidak bisa terhubung ke server. Coba lagi nanti.' }
  }

  if (!response.ok) {
    return { error: 'Gagal mengunggah foto. Coba lagi.' }
  }

  revalidatePath('/dashboard/pengaturan')
  revalidatePath('/dashboard')
  return { success: true }
}
