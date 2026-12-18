export function uid(prefix = ''): string {
  const raw =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  return prefix ? `${prefix}_${raw}` : raw
}

export function randomSalt(): string {
  return uid('salt')
}

function fallbackHash(text: string): string {
  // Dipakai hanya bila crypto.subtle tidak tersedia (konteks non-HTTPS, mis. akses LAN).
  let out = ''
  for (let seed = 0; seed < 8; seed++) {
    let h1 = 0xdeadbeef ^ seed
    let h2 = 0x41c6ce57 ^ (seed * 2654435761)
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i)
      h1 = Math.imul(h1 ^ ch, 2654435761)
      h2 = Math.imul(h2 ^ ch, 1597334677)
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
    out += (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')
  }
  return out
}

export async function hashText(text: string): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    return fallbackHash(text)
  }
  const data = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function generateApiKey(): string {
  return `nx_${uid('')}${uid('')}`.replace(/-/g, '')
}
