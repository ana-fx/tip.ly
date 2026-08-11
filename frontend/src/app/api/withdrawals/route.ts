import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// Route Handler biasa, bukan Server Action — sengaja dipakai untuk endpoint
// ini karena resolusi ID Server Action di versi Next.js ini pernah salah
// dispatch ke action lain (bug framework, bukan bug logika), jadi dihindari
// untuk interaksi yang penting seperti penarikan dana.
const API_URL = process.env.API_URL ?? 'http://localhost:8080'

export async function POST(request: Request) {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value
  if (!token) {
    return NextResponse.json({ error: 'Sesi kamu sudah berakhir. Masuk lagi.' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  if (!body) {
    return NextResponse.json({ error: 'Request tidak valid.' }, { status: 400 })
  }

  const { amount, bankName, accountNumber, accountHolder } = body as {
    amount?: number
    bankName?: string
    accountNumber?: string
    accountHolder?: string
  }

  if (!amount || amount < 50000) {
    return NextResponse.json({ error: 'Nominal penarikan minimal Rp 50.000.' }, { status: 400 })
  }
  if (!bankName?.trim() || !accountNumber?.trim() || !accountHolder?.trim()) {
    return NextResponse.json(
      { error: 'Nama bank, nomor rekening, dan nama pemilik rekening wajib diisi.' },
      { status: 400 }
    )
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/api/me/withdrawals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        amount,
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim(),
        accountHolder: accountHolder.trim(),
      }),
    })
  } catch {
    return NextResponse.json({ error: 'Tidak bisa terhubung ke server. Coba lagi nanti.' }, { status: 502 })
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    return NextResponse.json({ error: data?.error ?? 'Gagal mengirim permintaan penarikan.' }, { status: response.status })
  }

  return NextResponse.json(data, { status: 201 })
}
