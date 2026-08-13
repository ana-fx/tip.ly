'use client'

import { useState, useTransition } from 'react'
import { Heart } from 'lucide-react'
import type { AlertPosition } from '@/lib/dashboard-data'
import { updateAlertPosition } from './alert-position-actions'

const OPTIONS: { value: AlertPosition; label: string; hotspot: string }[] = [
  { value: 'top-left', label: 'Kiri Atas', hotspot: 'top-1.5 left-1.5' },
  { value: 'top-right', label: 'Kanan Atas', hotspot: 'top-1.5 right-1.5' },
  { value: 'center', label: 'Tengah', hotspot: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2' },
  { value: 'bottom-left', label: 'Kiri Bawah', hotspot: 'bottom-1.5 left-1.5' },
  { value: 'bottom-right', label: 'Kanan Bawah', hotspot: 'bottom-1.5 right-1.5' },
]

// Sama persis dengan mapping di overlay-widget.tsx — supaya preview di sini
// benar-benar mencerminkan posisi alert yang akan tampil di overlay OBS.
const POSITION_CLASSES: Record<AlertPosition, string> = {
  center: 'items-center justify-center',
  'top-left': 'items-start justify-start',
  'top-right': 'items-start justify-end',
  'bottom-left': 'items-end justify-start',
  'bottom-right': 'items-end justify-end',
}

export function AlertPositionPicker({ current }: { current: AlertPosition }) {
  const [selected, setSelected] = useState<AlertPosition>(current)
  const [isPending, startTransition] = useTransition()

  const select = (position: AlertPosition) => {
    setSelected(position)
    startTransition(async () => {
      await updateAlertPosition(position)
    })
  }

  return (
    <div>
      <div className="relative aspect-video w-full max-w-sm overflow-hidden border-2 border-white/20 bg-neutral-900">
        <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-[8px] leading-relaxed text-slate-600">
          area game / konten stream kamu
        </div>

        <div className={`absolute inset-0 flex ${POSITION_CLASSES[selected]} p-3 transition-[align-items,justify-content]`}>
          <div
            className="flex origin-center scale-90 flex-col items-center border border-white bg-black/90 px-2.5 py-2 text-center"
            style={{ boxShadow: '2px 2px 0px #ff00ff' }}
          >
            <div className="flex items-center gap-1">
              <Heart className="h-2.5 w-2.5 text-fuchsia-400" />
              <span className="text-[7px] text-white">Nama Donatur</span>
            </div>
            <p className="mt-0.5 text-[8px] text-cyan-300">Rp 20.000</p>
          </div>
        </div>

        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            disabled={isPending}
            onClick={() => select(opt.value)}
            className={`absolute h-6 w-6 border-2 transition-colors ${opt.hotspot} ${
              selected === opt.value ? 'border-cyan-300 bg-cyan-300/20' : 'border-white/30 bg-black/30 hover:border-white'
            }`}
            aria-label={opt.label}
            title={opt.label}
          />
        ))}
      </div>

      <p className="mt-2 text-[9px] text-slate-500">
        Posisi alert saat ini: <span className="text-cyan-300">{OPTIONS.find((o) => o.value === selected)?.label}</span>. Klik
        kotak di pojok/tengah preview untuk mengganti.
      </p>
    </div>
  )
}
