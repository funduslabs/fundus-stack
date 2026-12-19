import { scrypt } from "node:crypto";
import { CODE_HASH_LENGTH } from "../constants/CODE_HASH_LENGTH.ts";

/**
 * The `scrypt` hash of a one-time code with the salt, `CODE_HASH_LENGTH`
 * bytes long, for `hashCode` and `verifyCode`.
 *
 * @param code - The one-time code.
 * @param salt - The random salt stored with the hash.
 * @returns The hash.
 */
export function scryptCode(code: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(code, salt, CODE_HASH_LENGTH, (error, hash) => {
      if (error === null) resolve(hash);
      else reject(error);
    });
  });
}
