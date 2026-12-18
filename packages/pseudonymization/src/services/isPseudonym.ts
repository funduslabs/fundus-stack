import { pseudonymPattern } from "../constants/pseudonymPattern.ts";

/** Whether a value has the form of a pseudonym (`psn_` and 26 lowercase Crockford base32 characters). */
export function isPseudonym(value: unknown): value is string {
  return typeof value === "string" && pseudonymPattern.test(value);
}
