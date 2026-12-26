import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISession } from "../interfaces/ISession.ts";
import { loadCurrentSession } from "./loadCurrentSession.ts";
import { realmOfPrincipal } from "../../../services/realmOfPrincipal.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";

/**
 * Reads the session of the request.
 *
 * @param context - The context of the request.
 * @returns The session, or why it could not be read.
 */
export async function readCurrentSession(
  context: IRequestContext,
): Promise<IResult<ISession, IRequestError>> {
  const realm = realmOfPrincipal(context);
  if (!realm.isOk) return realm;
  return runRealmTransaction(context, {
    realm: realm.value,
    work: (transaction) => loadCurrentSession(context, transaction),
  });
}
