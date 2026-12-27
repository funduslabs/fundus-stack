import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { INotificationReader } from "../interfaces/INotificationReader.ts";

/**
 * The signed-in user, taken from the session alone and never from the path,
 * query or body, and the language they read in: theirs, else the
 * organization's default. `403` `forbidden` for any other principal.
 *
 * @param context - The context of the request, whose session names the user.
 * @param transaction - The transaction of the tenant, used to read the user's locale.
 * @returns The user id and language, or `forbidden`.
 */
export async function notificationReaderOf(
  context: IRequestContext,
  transaction: ITenantTransaction,
): Promise<IResult<INotificationReader, IRequestError>> {
  const userId = context.principal?.type === "user" ? context.principal.id : undefined;
  if (userId === undefined) return err({ code: "forbidden", detail: "Only a user has notifications." });
  const user = await findUserById(transaction, { userId });
  if (user?.locale !== undefined && user.locale !== null) return ok({ userId, language: user.locale });
  const tenant = requestTenantOf(context);
  return tenant.isOk ? ok({ userId, language: tenant.value.defaultLocale }) : tenant;
}
