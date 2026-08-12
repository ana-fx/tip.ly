interface StatusBadgeProps {
  status: string
  labels: Record<string, string>
  colors: Record<string, string>
}

export function StatusBadge({ status, labels, colors }: StatusBadgeProps) {
  return (
    <span className={`border px-1.5 py-0.5 text-[8px] uppercase ${colors[status] ?? 'border-slate-500 text-slate-400'}`}>
      {labels[status] ?? status}
    </span>
  )
}
