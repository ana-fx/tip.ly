'use client'

import { useActionState, useRef, useState } from 'react'
import { User as UserIcon, Pencil } from 'lucide-react'
import { updateAvatar, type UpdateAvatarState } from '@/app/dashboard/actions'

const MAX_AVATAR_BYTES = 2 * 1024 * 1024

interface AvatarEditProps {
  avatarUrl: string | null
  displayName: string
}

export function AvatarEdit({ avatarUrl, displayName }: AvatarEditProps) {
  const [state, formAction, pending] = useActionState<UpdateAvatarState, FormData>(updateAvatar, {})
  const formRef = useRef<HTMLFormElement>(null)
  const [clientError, setClientError] = useState<string | null>(null)

  return (
    <div className="flex-shrink-0">
      <form ref={formRef} action={formAction} className="relative">
        <label className="group relative block h-14 w-14 cursor-pointer">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt={displayName} className="h-14 w-14 border-2 border-white/20 object-cover" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center border-2 border-white/20 text-slate-500">
              <UserIcon className="h-6 w-6" />
            </div>
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-black/70 opacity-0 transition-opacity group-hover:opacity-100">
            <Pencil className="h-4 w-4 text-white" />
          </span>
          <input
            type="file"
            name="avatar"
            accept="image/png,image/jpeg,image/webp"
            className="absolute h-px w-px opacity-0"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (!file) return
              if (file.size > MAX_AVATAR_BYTES) {
                setClientError('Ukuran file maksimal 2MB.')
                e.target.value = ''
                return
              }
              setClientError(null)
              formRef.current?.requestSubmit()
            }}
          />
        </label>
      </form>
      {pending && <p className="mt-1 text-[9px] text-slate-400">Mengunggah...</p>}
      {clientError && <p className="mt-1 text-[9px] text-red-400">{clientError}</p>}
      {state.error && <p className="mt-1 text-[9px] text-red-400">{state.error}</p>}
    </div>
  )
}
