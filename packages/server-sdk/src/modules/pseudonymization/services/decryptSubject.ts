import { createDecipheriv } from "node:crypto";
import { attemptSync, err, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import { CIPHERTEXT_VERSION } from "../constants/CIPHERTEXT_VERSION.ts";
import { NONCE_BYTES } from "../constants/NONCE_BYTES.ts";
import { TAG_BYTES } from "../constants/TAG_BYTES.ts";
import type { ISubjectRow } from "../interfaces/ISubjectRow.ts";
import { associatedDataOf } from "./associatedDataOf.ts";
import { rowKeyOf } from "./rowKeyOf.ts";

/**
 * Decrypts a `subject`; a value that does not belong to the row or key throws `pseudonym_decryption_failed`.
 *
 * @param tenantKey - The tenant key of the row's key version.
 * @param row - The row the `subject` is bound to.
 * @param subject - The stored `v1.<nonce>.<ciphertext and tag>` value.
 * @returns The user id, or `pseudonym_decryption_failed`.
 */
export function decryptSubject(
  tenantKey: Uint8Array,
  row: ISubjectRow,
  subject: string,
): IResult<string, IError<"pseudonym_decryption_failed">> {
  const [version, nonceText, sealedText, ...rest] = subject.split(".");
  const nonce = Buffer.from(nonceText ?? "", "base64url");
  const sealed = Buffer.from(sealedText ?? "", "base64url");
  if (
    version !== CIPHERTEXT_VERSION ||
    rest.length > 0 ||
    nonce.length !== NONCE_BYTES ||
    sealed.length <= TAG_BYTES
  ) {
    return failed();
  }
  const userId = attemptSync(() => {
    const decipher = createDecipheriv("aes-256-gcm", rowKeyOf(tenantKey, row), nonce, {
      authTagLength: TAG_BYTES,
    });
    decipher.setAAD(associatedDataOf(row));
    decipher.setAuthTag(sealed.subarray(sealed.length - TAG_BYTES));
    return Buffer.concat([
      decipher.update(sealed.subarray(0, sealed.length - TAG_BYTES)),
      decipher.final(),
    ]).toString("utf8");
  });
  return userId.isOk ? userId : failed(userId.error);
}

/** The failure of a `subject` that does not decrypt with its row key. */
function failed(cause?: unknown): IResult<never, IError<"pseudonym_decryption_failed">> {
  return err({
    code: "pseudonym_decryption_failed",
    detail: "The mapping row does not decrypt with its key.",
    cause,
  });
}
