import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { NotificationReader } from "../interfaces/NotificationReader.ts";

/**
 * The signed-in user, taken from the session alone and never from the path,
 * query or body, and the language they read in: theirs, else the
 * organization's default. `403` `forbidden` for any other principal.
 */
export async function notificationReaderOf(
  context: RequestContext,
  transaction: TenantTransaction,
): Promise<IResult<NotificationReader, IRequestError>> {
  const userId = context.principal?.type === "user" ? context.principal.id : undefined;
  if (userId === undefined) return err({ code: "forbidden", detail: "Only a user has notifications." });
  const user = await findUserById(transaction, { userId });
  if (user?.locale !== undefined && user.locale !== null) return ok({ userId, language: user.locale });
  const tenant = requestTenantOf(context);
  return tenant.isOk ? ok({ userId, language: tenant.value.defaultLocale }) : tenant;
}
