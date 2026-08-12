export function ActivityRow({ children, amount }: { children: React.ReactNode; amount: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-2 border-white/20 p-4">
      <div className="min-w-0 flex-1">{children}</div>
      <p className="flex-shrink-0 text-xs text-cyan-300">{amount}</p>
    </div>
  )
}
