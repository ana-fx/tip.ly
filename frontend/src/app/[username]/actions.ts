'use server'

export type DonateState = {
  error?: string
  donorName?: string
  message?: string
  amount?: string
  snapToken?: string
  donationId?: string
}

const API_URL = process.env.API_URL ?? 'http://localhost:8080'

export async function donate(
  username: string,
  _prevState: DonateState,
  formData: FormData
): Promise<DonateState> {
  const donorName = formData.get('donorName')
  const message = formData.get('message')
  const amountRaw = formData.get('amount')

  const donorNameStr = typeof donorName === 'string' ? donorName : ''
  const messageStr = typeof message === 'string' ? message : ''
  const amountStr = typeof amountRaw === 'string' ? amountRaw : ''

  const amount = Number(amountStr)
  if (!amount || amount < 1000) {
    return {
      error: 'Nominal donasi minimal Rp 1.000.',
      donorName: donorNameStr,
      message: messageStr,
      amount: amountStr,
    }
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/api/donations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, donorName: donorNameStr, message: messageStr, amount }),
    })
  } catch {
    return {
      error: 'Tidak bisa terhubung ke server. Coba lagi nanti.',
      donorName: donorNameStr,
      message: messageStr,
      amount: amountStr,
    }
  }

  if (!response.ok) {
    return {
      error: 'Gagal mengirim dukungan. Coba lagi.',
      donorName: donorNameStr,
      message: messageStr,
      amount: amountStr,
    }
  }

  const { id, snapToken } = (await response.json()) as { id: string; snapToken?: string }

  return { donationId: id, snapToken }
}
