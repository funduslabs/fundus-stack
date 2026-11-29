import { createHmac } from "node:crypto";
import { decodeBase32 } from "./decodeBase32.ts";

/**
 * Computes the 6-digit TOTP code (RFC 6238) of a base32 secret for a time
 * step counter, as an authenticator app does.
 */
export function computeTotp(secret: string, counter: number): string {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", decodeBase32(secret)).update(message).digest();
  const offset = (digest.at(-1) ?? 0) & 15;
  return String((digest.readUInt32BE(offset) & 0x7f_ff_ff_ff) % 1_000_000).padStart(6, "0");
}
