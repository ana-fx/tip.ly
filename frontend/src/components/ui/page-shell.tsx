import { pixelFont } from '@/lib/fonts'

interface PageShellProps {
  /** Rendered as the standard pink-shadow h1. Omit and put a custom header
   * as the first child instead when a page needs something fancier (e.g.
   * the dashboard overview's avatar + greeting). */
  title?: React.ReactNode
  children: React.ReactNode
}

export function PageShell({ title, children }: PageShellProps) {
  return (
    <main className={`min-h-screen bg-black px-4 py-10 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-3xl">
        {title !== undefined && (
          <h1 className="mb-8 text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
            {title}
          </h1>
        )}
        {children}
      </div>
    </main>
  )
}
