import { createHmac } from "node:crypto";
import { decodeBase32 } from "./decodeBase32.ts";
import type { IComputeTotpArgs } from "../interfaces/IComputeTotpArgs.ts";

/**
 * Computes the 6-digit TOTP code (RFC 6238, HMAC-SHA-1) of a base32
 * secret for one time step counter.
 *
 * @param input - The base32 secret and the time step counter.
 * @returns The code, six digits with leading zeros.
 */
export function computeTotp(input: IComputeTotpArgs): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(input.counter));
  const digest = createHmac("sha1", decodeBase32(input.secret)).update(counter).digest();
  const offset = (digest.at(-1) ?? 0) & 15;
  const number = digest.readUInt32BE(offset) & 0x7f_ff_ff_ff;
  return String(number % 1_000_000).padStart(6, "0");
}
