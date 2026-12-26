import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { mailAddressSchema } from "@fundusstack/server-sdk/mail";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { z } from "zod";
import type { IMailContent } from "../interfaces/IMailContent.ts";
import type { IMailEncryptionArgs } from "../interfaces/IMailEncryptionArgs.ts";
import { decryptSecret } from "./decryptSecret.ts";
import { mailBindingOf } from "./mailBindingOf.ts";

const contentSchema = z.object({
  sender: mailAddressSchema,
  recipient: mailAddressSchema,
  subject: z.string(),
  html: z.string(),
  text: z.string(),
});

/**
 * Decrypts the content of a queued mail. A ciphertext of another row, or one
 * that does not hold a mail, is `secret_decryption_failed`, without its content.
 *
 * @param input - The key ring, the tenant and the id of the mail.
 * @param ciphertext - The stored content.
 * @returns The content, or why it cannot be read.
 */
export async function decryptMailContent(
  input: IMailEncryptionArgs,
  ciphertext: string,
): Promise<IResult<IMailContent, IRequestError>> {
  const plaintext = decryptSecret({
    keyRing: input.keyRing,
    ciphertext,
    associatedData: mailBindingOf(input.tenantId, input.id),
  });
  if (!plaintext.isOk) return plaintext;
  const parsed = await attempt((): unknown => JSON.parse(plaintext.value));
  const content = contentSchema.safeParse(parsed.isOk ? parsed.value : undefined);
  if (!content.success)
    return err({ code: "secret_decryption_failed", detail: "A queued mail does not hold a mail." });
  return ok(content.data);
}
