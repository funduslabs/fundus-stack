import { FundusError } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { NotificationReader } from "../interfaces/NotificationReader.ts";

/**
 * The signed-in user, taken from the session alone and never from the path,
 * query or body, and the language they read in: theirs, else the
 * organization's default.
 */
export async function notificationReaderOf(
  context: RequestContext,
  transaction: TenantTransaction,
): Promise<NotificationReader> {
  const userId = context.principal?.type === "user" ? context.principal.id : undefined;
  if (userId === undefined) {
    throw new FundusError("forbidden", "Only a user has notifications.", { status: 403 });
  }
  const user = await findUserById(transaction, { userId });
  return { userId, language: user?.locale ?? requestTenantOf(context).defaultLocale };
}
