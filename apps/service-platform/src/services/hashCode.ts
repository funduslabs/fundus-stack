import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { CODE_HASH_LENGTH } from "../constants/CODE_HASH_LENGTH.ts";

/** `scrypt` as a promise. */

/**
 * Hashes a short one-time code (the 6 digits of a sign-in mail) with
 * `scrypt` and a random salt, so a leaked row does not reveal it cheaply.
 * The result is `<salt>.<hash>`, both base64url; `verifyCode` checks it.
 */
export async function hashCode(code: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = (await promisify(scrypt)(code, salt, CODE_HASH_LENGTH)) as Buffer;
  return `${salt.toString("base64url")}.${hash.toString("base64url")}`;
}
