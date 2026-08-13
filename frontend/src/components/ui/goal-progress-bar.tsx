import { formatRupiah } from '@/lib/format'

interface GoalProgressBarProps {
  label: string
  amount: number
  progress: number
  className?: string
}

export function GoalProgressBar({ label, amount, progress, className = '' }: GoalProgressBarProps) {
  if (amount <= 0) return null

  const percent = Math.min(100, Math.round((progress / amount) * 100))

  return (
    <div className={`border-2 border-white/20 p-3 ${className}`}>
      {label && <p className="mb-1.5 truncate text-[9px] text-slate-400">{label}</p>}
      <div className="mb-1.5 h-3 w-full border border-white/20 bg-white/5">
        <div className="h-full bg-cyan-300 transition-[width]" style={{ width: `${percent}%` }} />
      </div>
      <div className="flex items-center justify-between gap-2 text-[9px] whitespace-nowrap text-slate-400">
        <span className="text-cyan-300">{formatRupiah(progress)}</span>
        <span>
          {percent}% dari {formatRupiah(amount)}
        </span>
      </div>
    </div>
  )
}
