'use client'

import { useActionState, useState, useTransition } from 'react'
import { GoalProgressBar } from '@/components/ui/goal-progress-bar'
import { formatRupiah } from '@/lib/format'
import { updateGoal, resetGoal, turnOffGoal, type GoalFormState } from './goal-actions'

interface GoalFormProps {
  goalAmount: number
  goalLabel: string
  goalProgress: number
}

const initialState: GoalFormState = {}

export function GoalForm({ goalAmount, goalLabel, goalProgress }: GoalFormProps) {
  const [state, formAction, pending] = useActionState(updateGoal, initialState)
  const [isResetting, startReset] = useTransition()
  const [amount, setAmount] = useState(String(goalAmount || ''))
  const [label, setLabel] = useState(goalLabel)

  return (
    <div>
      {goalAmount > 0 && (
        <div className="mb-4">
          <GoalProgressBar label={goalLabel} amount={goalAmount} progress={goalProgress} />
          <p className="mt-2 text-[9px] text-slate-500">
            Progress terhitung sejak target ini dipasang/di-reset. Sudah terkumpul {formatRupiah(goalProgress)}.
          </p>
        </div>
      )}

      <form action={formAction} className="flex flex-col gap-3">
        <div>
          <label htmlFor="label" className="mb-1.5 block text-[9px] text-slate-400">
            Label target (opsional)
          </label>
          <input
            id="label"
            name="label"
            type="text"
            maxLength={100}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Misal: Upgrade kamera stream"
            className="h-10 w-full border-2 border-white/20 bg-white/5 px-3 text-xs text-white outline-none placeholder:text-slate-500 focus:border-cyan-300"
          />
        </div>

        <div>
          <label htmlFor="amount" className="mb-1.5 block text-[9px] text-slate-400">
            Target nominal (Rp) — isi 0 untuk mematikan target
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            min={0}
            step={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="h-10 w-full border-2 border-white/20 bg-white/5 px-3 text-xs text-white outline-none focus:border-cyan-300"
          />
        </div>

        {state.error && (
          <p role="alert" className="text-[10px] text-red-400">
            {state.error}
          </p>
        )}
        {state.success && <p className="text-[10px] text-green-400">Target donasi disimpan.</p>}

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={pending}
            className="border-2 border-white px-4 py-2 text-[10px] hover:bg-white hover:text-black disabled:opacity-50"
          >
            {pending ? 'Menyimpan...' : 'Simpan Target'}
          </button>

          {goalAmount > 0 && (
            <>
              <button
                type="button"
                disabled={isResetting}
                onClick={() =>
                  startReset(async () => {
                    await resetGoal(goalAmount, label)
                  })
                }
                className="border-2 border-cyan-300/50 px-4 py-2 text-[10px] text-cyan-300 hover:border-cyan-300 hover:bg-cyan-300 hover:text-black disabled:opacity-50"
              >
                {isResetting ? '...' : 'Reset Progress'}
              </button>
              <button
                type="button"
                disabled={isResetting}
                onClick={() =>
                  startReset(async () => {
                    await turnOffGoal()
                  })
                }
                className="border-2 border-red-400/50 px-4 py-2 text-[10px] text-red-400 hover:border-red-400 hover:bg-red-400 hover:text-black disabled:opacity-50"
              >
                Matikan Target
              </button>
            </>
          )}
        </div>
      </form>
    </div>
  )
}
