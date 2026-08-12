import type { Metadata } from 'next'
import { pixelFont } from '@/lib/fonts'
import { requireMe, avatarSrc } from '@/lib/dashboard-data'
import { requireSessionToken } from '@/lib/session'
import { Card } from '@/components/ui/card'
import { CopyLinkButton } from '@/components/ui/copy-link-button'
import { AvatarUploadForm } from './avatar-upload-form'

export const metadata: Metadata = {
  title: 'Pengaturan — tip.ly',
  description: 'Kelola informasi akun tip.ly kamu.',
}

export default async function SettingsPage() {
  const token = await requireSessionToken()
  const me = await requireMe(token)

  return (
    <main className={`min-h-screen bg-black px-4 py-10 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="mb-8 text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
          Pengaturan
        </h1>

        <div className="mb-6">
          <AvatarUploadForm currentAvatarUrl={avatarSrc(me.avatarUrl)} displayName={me.displayName} />
        </div>

        <Card className="mb-6">
          <p className="text-[10px] text-slate-400">Username</p>
          <p className="mt-1.5 text-xs">{me.username}</p>

          <p className="mt-4 text-[10px] text-slate-400">Nama tampilan</p>
          <p className="mt-1.5 text-xs">{me.displayName}</p>

          <p className="mt-4 text-[10px] text-slate-400">Email</p>
          <p className="mt-1.5 truncate text-xs">{me.email}</p>
        </Card>

        <p className="mb-4 text-[9px] leading-relaxed text-slate-500">
          Mengubah username, nama tampilan, dan email belum tersedia. Fitur ini akan ditambahkan di update berikutnya.
        </p>

        <Card className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] text-slate-400">Overlay donasi untuk OBS</p>
            <p className="mt-1.5 truncate text-xs text-cyan-300">
              tip.ly/overlay/{me.overlayToken}
            </p>
            <p className="mt-2 text-[9px] leading-relaxed text-slate-500">
              Tambahkan sebagai Browser Source di OBS supaya alert donasi baru muncul otomatis di stream kamu.
              Jangan bagikan link ini ke orang lain.
            </p>
          </div>
          <CopyLinkButton path={`/overlay/${me.overlayToken}`} />
        </Card>
      </div>
    </main>
  )
}
