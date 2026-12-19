import { timingSafeEqual } from "node:crypto";
import type { IVerifyCodeArgs } from "../interfaces/IVerifyCodeArgs.ts";
import { scryptCode } from "./scryptCode.ts";

/**
 * Checks a code against a hash made by `hashCode`, in constant time. A
 * missing hash (an address that cannot sign in) never matches, but costs
 * the same, so the answer time does not reveal it.
 *
 * @param input - The entered code and the stored hash, if any.
 * @returns Whether the code matches.
 */
export async function verifyCode(input: IVerifyCodeArgs): Promise<boolean> {
  const [salt = "", expected = ""] = (input.hash ?? ".").split(".");
  const actual = await scryptCode(input.code, Buffer.from(salt, "base64url"));
  const expectedBytes = Buffer.from(expected, "base64url");
  return expectedBytes.length === actual.length && timingSafeEqual(expectedBytes, actual);
}
