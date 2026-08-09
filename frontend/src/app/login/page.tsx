import type { Metadata } from 'next'
import AuthSwitch from '@/components/ui/auth-switch'
import { login, register } from './actions'

export const metadata: Metadata = {
  title: 'Masuk — tip.ly',
  description: 'Masuk atau daftar ke akun creator tip.ly kamu.',
}

export default function LoginPage() {
  return <AuthSwitch signInAction={login} signUpAction={register} />
}
