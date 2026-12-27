import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IMailContent } from "../interfaces/IMailContent.ts";
import type { IMailEncryptionArgs } from "../interfaces/IMailEncryptionArgs.ts";
import { encryptSecret } from "./encryptSecret.ts";
import { mailBindingOf } from "./mailBindingOf.ts";

/**
 * Encrypts the content of a queued mail as one value, bound to its tenant
 * and row (`mailBindingOf`).
 *
 * @param input - The key ring, the tenant and the id of the mail.
 * @param content - Sender, recipient, subject, HTML and text.
 * @returns The ciphertext, or why it could not be encrypted.
 */
export function encryptMailContent(
  input: IMailEncryptionArgs,
  content: IMailContent,
): IResult<string, IRequestError> {
  return encryptSecret({
    keyRing: input.keyRing,
    plaintext: JSON.stringify(content),
    associatedData: mailBindingOf(input.tenantId, input.id),
  });
}
