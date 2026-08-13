'use client'

import { useState, useTransition } from 'react'
import type { LucideIcon } from 'lucide-react'

type Variant = 'cyan' | 'green' | 'red'

const VARIANT_CLASS: Record<Variant, string> = {
  cyan: 'border-cyan-300/50 text-cyan-300 hover:border-cyan-300 hover:bg-cyan-300 hover:text-black',
  green: 'border-green-400 text-green-400 hover:bg-green-400 hover:text-black',
  red: 'border-red-400 text-red-400 hover:bg-red-400 hover:text-black',
}

interface ActionButtonProps {
  onAction: () => Promise<unknown>
  variant: Variant
  icon?: LucideIcon
  children: React.ReactNode
  /** If set, the button locks into this label (and stays disabled) after a
   * successful call instead of resetting — for actions with no other visual
   * feedback (e.g. "replay donation" doesn't change what's on screen). Skip
   * this when the parent already re-renders the button differently after
   * the action (e.g. via revalidatePath changing the data driving `children`). */
  successLabel?: string
  pendingLabel?: string
}

export function ActionButton({
  onAction,
  variant,
  icon: Icon,
  children,
  successLabel,
  pendingLabel = '...',
}: ActionButtonProps) {
  const [isPending, startTransition] = useTransition()
  const [done, setDone] = useState(false)

  return (
    <button
      type="button"
      disabled={isPending || done}
      onClick={() =>
        startTransition(async () => {
          await onAction()
          if (successLabel) setDone(true)
        })
      }
      className={`flex flex-shrink-0 items-center justify-center gap-1.5 border-2 px-2.5 py-1.5 text-[9px] whitespace-nowrap disabled:opacity-50 ${VARIANT_CLASS[variant]}`}
    >
      {Icon && <Icon className="h-3 w-3" />}
      {done && successLabel ? successLabel : isPending ? pendingLabel : children}
    </button>
  )
}
