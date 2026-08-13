interface ActivityRowProps {
  children: React.ReactNode
  amount: React.ReactNode
  /** Extra control rendered under the amount, e.g. a replay/approve button. */
  action?: React.ReactNode
}

export function ActivityRow({ children, amount, action }: ActivityRowProps) {
  return (
    <div className="flex flex-col gap-3 border-2 border-white/20 p-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1">{children}</div>
      <div className="flex flex-shrink-0 flex-col items-end gap-2">
        <p className="text-xs text-cyan-300">{amount}</p>
        {action}
      </div>
    </div>
  )
}
