import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function requireSessionToken(): Promise<string> {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value
  if (!token) {
    redirect('/login')
  }
  return token
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })
}
