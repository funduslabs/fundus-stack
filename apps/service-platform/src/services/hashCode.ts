import { randomBytes } from "node:crypto";
import { scryptCode } from "./scryptCode.ts";

/**
 * Hashes a short one-time code (the 6 digits of a sign-in mail) with
 * `scrypt` and a random salt, so a leaked row does not reveal it cheaply.
 * The result is `<salt>.<hash>`, both base64url; `verifyCode` checks it.
 *
 * @param code - The code as the user receives it.
 * @returns The salted hash to store.
 */
export async function hashCode(code: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptCode(code, salt);
  return `${salt.toString("base64url")}.${hash.toString("base64url")}`;
}
