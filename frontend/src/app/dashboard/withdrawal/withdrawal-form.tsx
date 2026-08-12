'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'

interface WithdrawalFormProps {
  balance: number
}

export function WithdrawalForm({ balance }: WithdrawalFormProps) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [amount, setAmount] = useState('')
  const [bankName, setBankName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [accountHolder, setAccountHolder] = useState('')

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setPending(true)

    try {
      const response = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(amount),
          bankName,
          accountNumber,
          accountHolder,
        }),
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        setError(data?.error ?? 'Gagal mengirim permintaan penarikan.')
        return
      }

      setSuccess(true)
      router.refresh()
    } catch {
      setError('Tidak bisa terhubung ke server. Coba lagi nanti.')
    } finally {
      setPending(false)
    }
  }

  if (success) {
    return (
      <div className="border-2 border-white/20 p-5 text-center">
        <p className="text-xs text-cyan-300">Permintaan penarikan berhasil dikirim.</p>
        <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
          Diproses manual oleh tim tip.ly. Waktu proses 3 hari setelah permintaan.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 border-2 border-white/20 p-5">
      <div>
        <label htmlFor="amount" className="mb-1.5 block text-[10px] text-slate-400">
          Nominal (maks {balance.toLocaleString('id-ID')})
        </label>
        <input
          id="amount"
          type="number"
          placeholder="50000"
          min={50000}
          max={balance}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          className="h-10 w-full border-2 border-white/20 bg-white/5 px-3 text-xs text-white outline-none focus:border-cyan-300"
        />
      </div>

      <div>
        <label htmlFor="bankName" className="mb-1.5 block text-[10px] text-slate-400">
          Nama Bank
        </label>
        <input
          id="bankName"
          type="text"
          placeholder="BCA"
          value={bankName}
          onChange={(e) => setBankName(e.target.value)}
          required
          className="h-10 w-full border-2 border-white/20 bg-white/5 px-3 text-xs text-white outline-none focus:border-cyan-300"
        />
      </div>

      <div>
        <label htmlFor="accountNumber" className="mb-1.5 block text-[10px] text-slate-400">
          Nomor Rekening
        </label>
        <input
          id="accountNumber"
          type="text"
          placeholder="1234567890"
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
          required
          className="h-10 w-full border-2 border-white/20 bg-white/5 px-3 text-xs text-white outline-none focus:border-cyan-300"
        />
      </div>

      <div>
        <label htmlFor="accountHolder" className="mb-1.5 block text-[10px] text-slate-400">
          Nama Pemilik Rekening
        </label>
        <input
          id="accountHolder"
          type="text"
          placeholder="Sesuai nama di buku tabungan"
          value={accountHolder}
          onChange={(e) => setAccountHolder(e.target.value)}
          required
          className="h-10 w-full border-2 border-white/20 bg-white/5 px-3 text-xs text-white outline-none focus:border-cyan-300"
        />
      </div>

      {error && <p className="text-[10px] text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={pending || balance < 50000}
        className="mt-1 h-11 border-2 border-white text-[10px] uppercase hover:bg-white hover:text-black disabled:cursor-default disabled:opacity-50"
      >
        {pending ? 'Mengirim...' : 'Ajukan Penarikan'}
      </button>

      {balance < 50000 && (
        <p className="text-[9px] text-slate-500">Saldo minimal Rp 50.000 untuk bisa mengajukan penarikan.</p>
      )}
    </form>
  )
}
