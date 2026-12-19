import { scrypt } from "node:crypto";
import { CODE_HASH_LENGTH } from "../constants/CODE_HASH_LENGTH.ts";

/**
 * The `scrypt` hash of a one-time code with the salt, `CODE_HASH_LENGTH`
 * bytes long, for `hashCode` and `verifyCode`.
 */
export function scryptCode(code: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(code, salt, CODE_HASH_LENGTH, (error, hash) => {
      if (error === null) resolve(hash);
      else reject(error);
    });
  });
}
