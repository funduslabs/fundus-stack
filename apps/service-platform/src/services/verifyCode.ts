import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { codeHashLength } from "../constants/codeHashLength.ts";
import type { VerifyCodeInput } from "../interfaces/VerifyCodeInput.ts";

/** `scrypt` as a promise. */
const scryptAsync = promisify(scrypt);

/**
 * Checks a code against a hash made by `hashCode`, in constant time. A
 * missing hash (an address that cannot sign in) never matches, but costs
 * the same, so the answer time does not reveal it.
 */
export async function verifyCode(input: VerifyCodeInput): Promise<boolean> {
  const [salt = "", expected = ""] = (input.hash ?? ".").split(".");
  const actual = (await scryptAsync(input.code, Buffer.from(salt, "base64url"), codeHashLength)) as Buffer;
  const expectedBytes = Buffer.from(expected, "base64url");
  return expectedBytes.length === actual.length && timingSafeEqual(expectedBytes, actual);
}
