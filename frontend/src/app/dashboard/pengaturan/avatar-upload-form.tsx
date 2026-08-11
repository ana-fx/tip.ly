'use client'

import { useActionState, useState } from 'react'
import { User as UserIcon, ImagePlus } from 'lucide-react'
import { updateAvatar, type UpdateAvatarState } from '@/app/dashboard/actions'

const MAX_AVATAR_BYTES = 2 * 1024 * 1024

interface AvatarUploadFormProps {
  currentAvatarUrl: string | null
  displayName: string
}

export function AvatarUploadForm({ currentAvatarUrl, displayName }: AvatarUploadFormProps) {
  const [state, formAction, pending] = useActionState<UpdateAvatarState, FormData>(updateAvatar, {})
  const [fileName, setFileName] = useState<string | null>(null)
  const [clientError, setClientError] = useState<string | null>(null)

  return (
    <form action={formAction} className="flex items-center gap-4 border-2 border-white/20 p-5">
      {currentAvatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={currentAvatarUrl} alt={displayName} className="h-14 w-14 flex-shrink-0 border-2 border-white/20 object-cover" />
      ) : (
        <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center border-2 border-white/20 text-slate-500">
          <UserIcon className="h-6 w-6" />
        </div>
      )}

      <div className="flex-1">
        <p className="mb-2 text-[10px] text-slate-400">Foto profil</p>
        <label className="flex h-10 max-w-xs cursor-pointer items-center gap-2 border-2 border-white/20 bg-white/5 px-3 text-[10px] text-slate-300 hover:border-cyan-300">
          <ImagePlus className="h-3.5 w-3.5 flex-shrink-0" />
          <span className="truncate">{fileName ?? 'Pilih foto (PNG/JPEG/WebP, maks 2MB)'}</span>
          <input
            type="file"
            name="avatar"
            accept="image/png,image/jpeg,image/webp"
            className="absolute h-px w-px opacity-0"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file && file.size > MAX_AVATAR_BYTES) {
                setClientError('Ukuran file maksimal 2MB.')
                setFileName(null)
                e.target.value = ''
                return
              }
              setClientError(null)
              setFileName(file?.name ?? null)
            }}
          />
        </label>

        {clientError && <p className="mt-2 text-[9px] text-red-400">{clientError}</p>}
        {state.error && <p className="mt-2 text-[9px] text-red-400">{state.error}</p>}
        {state.success && <p className="mt-2 text-[9px] text-cyan-300">Foto profil berhasil diperbarui.</p>}

        <button
          type="submit"
          disabled={pending}
          className="mt-3 border-2 border-white px-3 py-1.5 text-[10px] hover:bg-white hover:text-black disabled:cursor-default disabled:opacity-50"
        >
          {pending ? 'Mengunggah...' : 'Simpan Foto'}
        </button>
      </div>
    </form>
  )
}
