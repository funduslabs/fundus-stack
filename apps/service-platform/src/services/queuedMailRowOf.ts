import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IMailPartition } from "../interfaces/IMailPartition.ts";
import type { INewMail } from "../interfaces/INewMail.ts";
import type { IQueuedMailRow } from "../interfaces/IQueuedMailRow.ts";
import { encryptMailContent } from "./encryptMailContent.ts";
import { mailContentOf } from "./mailContentOf.ts";
import { privacyNoticeOf } from "./privacyNoticeOf.ts";

/**
 * The row of a mail to queue, with a new id and its content encrypted for
 * the tenant (or the operator partition) and that id.
 *
 * @param keyRing - The key ring of the tenant, or of the installation for the operators.
 * @param partition - The tenant, or the operators.
 * @param mail - The mail.
 * @returns The row, or why the content could not be encrypted.
 */
export function queuedMailRowOf(
  keyRing: IKeyRing,
  partition: IMailPartition,
  mail: INewMail,
): IResult<IQueuedMailRow, IRequestError> {
  const id = createUuidV7();
  const content = encryptMailContent(
    { keyRing, tenantId: partition.id, id },
    mailContentOf(mail, privacyNoticeOf(partition)),
  );
  if (!content.isOk) return content;
  return ok({
    id,
    kind: mail.kind,
    userId: mail.userId ?? null,
    topic: mail.topic ?? null,
    content: content.value,
    language: mail.language,
    expiresAt: mail.expiresAt,
  });
}
