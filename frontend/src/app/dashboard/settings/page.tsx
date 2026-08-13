import type { Metadata } from 'next'
import { requireMe, avatarSrc } from '@/lib/dashboard-data'
import { requireSessionToken } from '@/lib/session'
import { Card } from '@/components/ui/card'
import { CopyLinkButton } from '@/components/ui/copy-link-button'
import { PageShell } from '@/components/ui/page-shell'
import { AvatarUploadForm } from './avatar-upload-form'
import { GoalForm } from './goal-form'
import { AlertPositionPicker } from './alert-position-picker'

export const metadata: Metadata = {
  title: 'Pengaturan — tip.ly',
  description: 'Kelola informasi akun tip.ly kamu.',
}

export default async function SettingsPage() {
  const token = await requireSessionToken()
  const me = await requireMe(token)

  return (
    <PageShell title="Pengaturan">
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
          <p className="mt-1.5 truncate text-xs text-cyan-300">tip.ly/overlay/{me.overlayToken}</p>
          <p className="mt-2 text-[9px] leading-relaxed text-slate-500">
            Tambahkan sebagai Browser Source di OBS supaya alert donasi baru muncul otomatis di stream kamu. Jangan
            bagikan link ini ke orang lain.
          </p>
        </div>
        <CopyLinkButton path={`/overlay/${me.overlayToken}`} />
      </Card>

      <Card className="mt-6">
        <p className="mb-1 text-[10px] text-slate-400">Posisi Alert Donasi</p>
        <p className="mb-4 text-[9px] leading-relaxed text-slate-500">
          Pilih pojok layar supaya alert donasi tidak menutupi game/konten kamu saat live.
        </p>
        <AlertPositionPicker current={me.alertPosition} />
      </Card>

      <Card className="mt-6">
        <p className="mb-1 text-[10px] text-slate-400">Target Donasi (Milestone)</p>
        <p className="mb-4 text-[9px] leading-relaxed text-slate-500">
          Tampilkan progress bar target donasi di halaman donasi publik dan overlay OBS kamu.
        </p>
        <GoalForm goalAmount={me.goalAmount} goalLabel={me.goalLabel} goalProgress={me.goalProgress} />
      </Card>
    </PageShell>
  )
}
