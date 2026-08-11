import type { Metadata } from 'next'
import { SiteHeader } from '@/components/ui/site-header'
import { SiteFooter } from '@/components/ui/site-footer'
import { ErrorState } from '@/components/ui/error-state'

export const metadata: Metadata = {
  title: 'Halaman Tidak Ditemukan — tip.ly',
  description: 'Halaman yang kamu cari tidak ada.',
}

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <ErrorState
        code="404"
        title="Halaman tidak ditemukan"
        description="Halaman yang kamu cari mungkin sudah dipindah atau tidak pernah ada."
      />
      <SiteFooter />
    </>
  )
}
