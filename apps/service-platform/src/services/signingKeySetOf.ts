import type { ISigningKeySetOfArgs } from "../interfaces/ISigningKeySetOfArgs.ts";
import type { ISigningKeySet } from "../interfaces/ISigningKeySet.ts";
import type { ISigningKeyRow } from "../interfaces/ISigningKeyRow.ts";

/** Longest lifetime of a JWT the keys sign (product credentials, 5 minutes). */
const LONGEST_JWT_LIFETIME_MS = 300_000;

/**
 * Decides from the creation times which key signs, which keys the JWKS
 * lists and whether the next key is due: a key is
 * published twice `jwksMaxAge` before it signs (the very first key signs
 * at once), signs until the next one takes over, and stays published
 * twice `jwksMaxAge` plus the longest JWT lifetime after that, so every
 * cached JWKS and every issued JWT still verify. The next key is due
 * twice `jwksMaxAge` before the signing key's rotation time. `undefined`
 * while no key is stored.
 *
 * @param input - The stored keys, the current time, the rotation interval and `jwksMaxAge`, all in milliseconds.
 * @returns The key set, or `undefined`.
 */
export function signingKeySetOf(input: ISigningKeySetOfArgs): ISigningKeySet | undefined {
  const overlap = 2 * input.jwksMaxAgeMs;
  const rows = input.rows;
  const signsFrom = (index: number): number =>
    index === 0 ? (rows[0]?.createdAt.getTime() ?? 0) : (rows[index]?.createdAt.getTime() ?? 0) + overlap;
  let signingIndex = 0;
  rows.forEach((_row, index) => {
    if (signsFrom(index) <= input.now) signingIndex = index;
  });
  const signing = rows[signingIndex];
  if (signing === undefined) return undefined;
  const newest = rows.length - 1;
  const published: ISigningKeyRow[] = [];
  const retired: ISigningKeyRow[] = [];
  rows.forEach((row, index) => {
    const replacedAt = index < signingIndex ? signsFrom(index + 1) : Number.POSITIVE_INFINITY;
    (replacedAt + overlap + LONGEST_JWT_LIFETIME_MS > input.now ? published : retired).push(row);
  });
  const isRotationDue =
    newest === signingIndex && input.now >= signsFrom(signingIndex) + input.rotationMs - overlap;
  return { signing, published, isRotationDue, retired };
}
