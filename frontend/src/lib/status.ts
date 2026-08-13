export const DONATION_STATUS_LABEL: Record<string, string> = {
  pending: 'Menunggu',
  paid: 'Lunas',
  failed: 'Gagal',
}

export const DONATION_STATUS_CLASS: Record<string, string> = {
  pending: 'border-yellow-300 text-yellow-300',
  paid: 'border-cyan-300 text-cyan-300',
  failed: 'border-red-400 text-red-400',
}

export const WITHDRAWAL_STATUS_LABEL: Record<string, string> = {
  pending: 'Menunggu',
  processing: 'Diproses',
  completed: 'Selesai',
  rejected: 'Ditolak',
}

export const WITHDRAWAL_STATUS_CLASS: Record<string, string> = {
  pending: 'border-yellow-300 text-yellow-300',
  processing: 'border-cyan-300 text-cyan-300',
  completed: 'border-green-400 text-green-400',
  rejected: 'border-red-400 text-red-400',
}
