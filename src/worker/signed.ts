const encoder = new TextEncoder()
function encode(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}
function decode(text: string) {
  return Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0))
}

export async function signer(secret: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
  async function mac(value: string) {
    return encode(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value))))
  }
  return {
    mac,
    async seal(kind: string, data: unknown) {
      const payload = encode(encoder.encode(JSON.stringify(data)))
      return payload + '.' + await mac(kind + '.' + payload)
    },
    async open<T>(kind: string, value: unknown): Promise<T | undefined> {
      if (typeof value !== 'string' || value.length > 1800) return
      try {
        const parts = value.split('.')
        if (parts.length !== 2) return
        const [payload, signature] = parts
        if (!await crypto.subtle.verify('HMAC', key, decode(signature), encoder.encode(kind + '.' + payload))) return
        return JSON.parse(new TextDecoder().decode(decode(payload)))
      } catch { return }
    },
  }
}
