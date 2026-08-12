import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  className?: string
}

export function EmptyState({ icon: Icon, title, description, className = 'py-12' }: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center gap-3 border-2 border-dashed border-white/20 text-center ${className}`}>
      <Icon className="h-6 w-6 text-slate-500" />
      <p className="text-[10px] text-slate-300">{title}</p>
      <p className="max-w-xs text-[9px] leading-relaxed text-slate-500">{description}</p>
    </div>
  )
}
