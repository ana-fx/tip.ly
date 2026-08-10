import type { Metadata } from 'next'
import AuthCard from '@/components/ui/auth-card'
import { login, registerInit } from './actions'

export const metadata: Metadata = {
  title: 'Masuk — tip.ly',
  description: 'Masuk atau daftar ke akun creator tip.ly kamu.',
}

export default function LoginPage() {
  return <AuthCard signInAction={login} signUpAction={registerInit} />
}
