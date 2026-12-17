import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Session } from "../interfaces/Session.ts";
import { loadCurrentSession } from "./loadCurrentSession.ts";
import { realmOfPrincipal } from "../../../services/realmOfPrincipal.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";

/**
 * Reads the session of the request.
 */
export function readCurrentSession(context: RequestContext): Promise<Session> {
  return withRealmTransaction(context, {
    realm: realmOfPrincipal(context),
    work: (transaction) => loadCurrentSession(context, transaction),
  });
}
