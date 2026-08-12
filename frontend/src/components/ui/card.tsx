export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`border-2 border-white/20 p-5 ${className}`}>{children}</div>
}
