'use server'

import { revalidatePath } from 'next/cache'
import { authedAction } from '@/lib/server-action'

export type UpdateAvatarState = {
  error?: string
  success?: boolean
}

const MAX_AVATAR_BYTES = 2 * 1024 * 1024

export async function updateAvatar(
  _prevState: UpdateAvatarState,
  formData: FormData
): Promise<UpdateAvatarState> {
  const avatar = formData.get('avatar')
  if (!(avatar instanceof File) || avatar.size === 0) {
    return { error: 'Pilih foto dulu.' }
  }
  if (avatar.size > MAX_AVATAR_BYTES) {
    return { error: 'Ukuran file maksimal 2MB.' }
  }

  const avatarForm = new FormData()
  avatarForm.set('avatar', avatar)

  const result = await authedAction('/api/me/avatar', {
    method: 'POST',
    body: avatarForm,
    defaultError: 'Gagal mengunggah foto. Coba lagi.',
  })
  if (!result.ok) {
    return { error: result.error }
  }

  revalidatePath('/dashboard/settings')
  revalidatePath('/dashboard')
  return { success: true }
}
