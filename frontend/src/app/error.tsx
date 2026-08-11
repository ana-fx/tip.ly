'use client'

import { useEffect } from 'react'
import { SiteHeader } from '@/components/ui/site-header'
import { SiteFooter } from '@/components/ui/site-footer'
import { ErrorState } from '@/components/ui/error-state'

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <>
      <SiteHeader />
      <ErrorState
        code="500"
        title="Terjadi kesalahan"
        description="Ada yang tidak berjalan semestinya di halaman ini. Coba lagi, atau kembali ke beranda."
        actionLabel="Coba Lagi"
        onAction={retry}
      />
      <SiteFooter />
    </>
  )
}
