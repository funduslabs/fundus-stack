import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { codeHashLength } from "../constants/codeHashLength.ts";

/** `scrypt` as a promise. */
const scryptAsync = promisify(scrypt);

/**
 * Hashes a short one-time code (the 6 digits of a sign-in mail) with
 * `scrypt` and a random salt, so a leaked row does not reveal it cheaply.
 * The result is `<salt>.<hash>`, both base64url; `verifyCode` checks it.
 */
export async function hashCode(code: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = (await scryptAsync(code, salt, codeHashLength)) as Buffer;
  return `${salt.toString("base64url")}.${hash.toString("base64url")}`;
}
