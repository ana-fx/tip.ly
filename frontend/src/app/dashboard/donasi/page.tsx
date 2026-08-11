import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { Gift } from 'lucide-react'
import { pixelFont } from '@/lib/fonts'

export const metadata: Metadata = {
  title: 'Donasi — tip.ly',
  description: 'Riwayat donasi yang kamu terima.',
}

const API_URL = process.env.API_URL ?? 'http://localhost:8080'

type Donation = {
  id: string
  donorName: string
  message: string
  amount: number
  status: string
  createdAt: string
}

async function getDonations(token: string): Promise<Donation[] | null> {
  try {
    const response = await fetch(`${API_URL}/api/me/donations`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
    if (!response.ok) return null
    return (await response.json()) as Donation[]
  } catch {
    return null
  }
}

const STATUS_LABEL: Record<string, string> = {
  paid: 'Lunas',
  pending: 'Menunggu',
  failed: 'Gagal',
}

const STATUS_CLASS: Record<string, string> = {
  paid: 'border-cyan-300 text-cyan-300',
  pending: 'border-yellow-300 text-yellow-300',
  failed: 'border-red-400 text-red-400',
}

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default async function DonasiPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value

  if (!token) {
    redirect('/login')
  }

  const donations = await getDonations(token)
  if (donations === null) {
    redirect('/login')
  }

  const paid = donations.filter((d) => d.status === 'paid')
  const totalPaid = paid.reduce((sum, d) => sum + d.amount, 0)
  const pendingCount = donations.filter((d) => d.status === 'pending').length

  return (
    <main className={`min-h-screen bg-black px-4 py-10 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="mb-8 text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
          Donasi
        </h1>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="border-2 border-white/20 p-5">
            <p className="text-[10px] text-slate-400">Total donasi lunas</p>
            <p className="mt-2 text-lg text-cyan-300">{formatRupiah(totalPaid)}</p>
          </div>
          <div className="border-2 border-white/20 p-5">
            <p className="text-[10px] text-slate-400">Jumlah donasi lunas</p>
            <p className="mt-2 text-lg">{paid.length}</p>
          </div>
          <div className="border-2 border-white/20 p-5">
            <p className="text-[10px] text-slate-400">Menunggu pembayaran</p>
            <p className="mt-2 text-lg text-yellow-300">{pendingCount}</p>
          </div>
        </div>

        {donations.length === 0 ? (
          <div className="flex flex-col items-center gap-3 border-2 border-dashed border-white/20 py-16 text-center">
            <Gift className="h-6 w-6 text-slate-500" />
            <p className="text-[10px] text-slate-300">Belum ada donasi masuk.</p>
            <p className="max-w-xs text-[9px] leading-relaxed text-slate-500">
              Bagikan link halaman kamu supaya penggemar bisa mulai kirim dukungan.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {donations.map((d) => (
              <div key={d.id} className="flex items-start justify-between gap-4 border-2 border-white/20 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs">{d.donorName}</p>
                    <span
                      className={`border px-1.5 py-0.5 text-[8px] uppercase ${STATUS_CLASS[d.status] ?? 'border-slate-500 text-slate-400'}`}
                    >
                      {STATUS_LABEL[d.status] ?? d.status}
                    </span>
                  </div>
                  {d.message && (
                    <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400">{d.message}</p>
                  )}
                  <p className="mt-1.5 text-[9px] text-slate-500">{formatDate(d.createdAt)}</p>
                </div>
                <p className="flex-shrink-0 text-xs text-cyan-300">{formatRupiah(d.amount)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
