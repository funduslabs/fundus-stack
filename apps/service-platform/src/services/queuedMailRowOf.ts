import { createUuidV7, type IResult, ok } from "@fundusstack/core";
import type { IKeyRing } from "@fundusstack/secrets";
import type { IRequestError } from "@fundusstack/server";
import { MAIL_LANGUAGE } from "../constants/MAIL_LANGUAGE.ts";
import type { INewMail } from "../interfaces/INewMail.ts";
import type { IQueuedMailRow } from "../interfaces/IQueuedMailRow.ts";
import { encryptMailContent } from "./encryptMailContent.ts";
import { mailContentOf } from "./mailContentOf.ts";

/**
 * The row of a mail to queue, with a new id and its content encrypted for
 * the tenant (or the operator partition) and that id.
 *
 * @param keyRing - The key ring of the tenant, or of the installation for the operators.
 * @param tenantId - The tenant, or the operator partition.
 * @param mail - The mail.
 * @returns The row, or why the content could not be encrypted.
 */
export function queuedMailRowOf(
  keyRing: IKeyRing,
  tenantId: string,
  mail: INewMail,
): IResult<IQueuedMailRow, IRequestError> {
  const id = createUuidV7();
  const content = encryptMailContent({ keyRing, tenantId, id }, mailContentOf(mail, MAIL_LANGUAGE));
  if (!content.isOk) return content;
  return ok({
    id,
    kind: mail.kind,
    userId: mail.userId ?? null,
    topic: mail.topic ?? null,
    content: content.value,
    language: MAIL_LANGUAGE,
    expiresAt: mail.expiresAt,
  });
}
