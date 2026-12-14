const ALPHABET = "0123456789abcdefghjkmnpqrstvwxyz"; // Crockford base32, lowercase
const TIME_LENGTH = 10;
const RANDOM_LENGTH = 16;
const PREFIX_PATTERN = /^[a-z][a-z0-9]{0,15}$/;

function encodeTime(ms: number): string {
  let out = "";
  let rest = ms;
  for (let i = 0; i < TIME_LENGTH; i++) {
    out = ALPHABET[rest % 32] + out;
    rest = Math.floor(rest / 32);
  }
  return out;
}

function encodeRandom(): string {
  const bytes = new Uint8Array(RANDOM_LENGTH);
  globalThis.crypto.getRandomValues(bytes);
  let out = "";
  for (const byte of bytes) out += ALPHABET[byte % 32];
  return out;
}

/**
 * Creates a prefixed, time-sortable identifier such as `evt_01jh5x...`.
 * IDs sort lexicographically by creation time, which keeps audit trails and
 * event streams naturally ordered.
 *
 * @param prefix - 1 to 16 lowercase letters or digits, starting with a letter.
 * @param now - The creation time in milliseconds.
 * @returns The new identifier.
 */
export function createId(prefix: string, now: number = Date.now()): string {
  if (!PREFIX_PATTERN.test(prefix)) {
    throw new TypeError(`Invalid id prefix "${prefix}": use 1-16 lowercase letters/digits`);
  }
  return `${prefix}_${encodeTime(now)}${encodeRandom()}`;
}
