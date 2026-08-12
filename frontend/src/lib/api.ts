export const API_URL = process.env.API_URL ?? 'http://localhost:8080'

// process.env.API_URL is only readable server-side. Client components (e.g. the
// OBS overlay widget, which polls the API directly from the browser) need the
// NEXT_PUBLIC_ variant, which Next.js inlines into the client bundle at build time.
export const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'

export function avatarSrc(avatarUrl: string): string | null {
  return avatarUrl ? `${API_URL}${avatarUrl}` : null
}
