import { randomBytes } from 'node:crypto';

/**
 * Génère un UUID version 7 (RFC 9562) : 48 bits de timestamp en millisecondes
 * suivis de bits aléatoires. Les identifiants sont triés par date de création,
 * ce qui garde les index B-tree compacts.
 *
 * PostgreSQL 17 ne fournit pas `uuidv7()` (arrive en PostgreSQL 18) : l'application les génère.
 */
export function uuidv7(timestampMs: number = Date.now()): string {
  const bytes = randomBytes(16);
  bytes.writeUIntBE(timestampMs, 0, 6);
  bytes[6] = (bytes[6] & 0x0f) | 0x70; // version 7
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variante RFC 9562

  const hex = bytes.toString('hex');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');
}
