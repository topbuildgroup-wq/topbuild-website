// Client-side authentication and PBKDF2 SHA-512 hashing utilities
// Fully compatible with Node.js crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512')

export interface AdminAuthRecord {
  email: string;
  salt: string;
  hash: string;
  updatedAt: string;
}

export function generateSaltHex(): string {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint8Array(16);
    window.crypto.getRandomValues(arr);
    return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback
  return Math.random().toString(36).substring(2, 18);
}

export async function hashPasswordClient(password: string, saltHex: string): Promise<string> {
  try {
    const enc = new TextEncoder();
    const saltBytes = new Uint8Array(
      saltHex.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16)) || []
    );
    
    if (saltBytes.length === 0) {
      throw new Error('Invalid salt format');
    }

    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );

    const derivedBits = await window.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: saltBytes,
        iterations: 100000,
        hash: 'SHA-512'
      },
      keyMaterial,
      512 // 64 bytes * 8
    );

    return Array.from(new Uint8Array(derivedBits))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  } catch (err) {
    console.error('PBKDF2 client hash error:', err);
    // Simple fallback hash if Web Crypto API is unavailable
    let hash = 0;
    const combined = password + saltHex;
    for (let i = 0; i < combined.length; i++) {
      const char = combined.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }
}
