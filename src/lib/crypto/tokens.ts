import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';

// =============================================================================
// Server-Only Token Encryption (AES-256-GCM)
// =============================================================================
// Encrypts ad-platform Page access tokens before saving them in Postgres.
// Uses TOKEN_ENCRYPTION_KEY from environment variables.

const ALGORITHM = 'aes-256-gcm';

function getEncryptionKey(): Buffer {
  if (typeof window !== 'undefined') {
    throw new Error('Token encryption must only run on the server.');
  }

  const secret = process.env.TOKEN_ENCRYPTION_KEY;
  if (!secret) {
    throw new Error(
      'Missing TOKEN_ENCRYPTION_KEY environment variable. Generate one with: openssl rand -hex 32'
    );
  }

  // If the user provided a 64-character hex string (32 bytes), decode directly
  if (/^[0-9a-fA-F]{64}$/.test(secret)) {
    return Buffer.from(secret, 'hex');
  }

  // Otherwise derive a consistent 32-byte key from whatever passphrase was provided
  return createHash('sha256').update(secret).digest();
}

// Output format: "<iv_base64>:<authTag_base64>:<ciphertext_base64>"
export function encryptToken(plainText: string): string {
  const key = getEncryptionKey();
  const iv = randomBytes(12); // 96-bit IV recommended for GCM
  const cipher = createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plainText, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    iv.toString('base64'),
    authTag.toString('base64'),
    encrypted.toString('base64'),
  ].join(':');
}

export function decryptToken(payload: string): string {
  const key = getEncryptionKey();
  const parts = payload.split(':');

  if (parts.length !== 3) {
    throw new Error('Invalid encrypted token format.');
  }

  const [ivB64, tagB64, dataB64] = parts;
  const iv = Buffer.from(ivB64, 'base64');
  const authTag = Buffer.from(tagB64, 'base64');
  const encrypted = Buffer.from(dataB64, 'base64');

  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}
