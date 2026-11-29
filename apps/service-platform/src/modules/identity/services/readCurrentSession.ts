import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Session } from "../interfaces/Session.ts";
import { loadCurrentSession } from "./loadCurrentSession.ts";
import { realmOfPrincipal } from "./realmOfPrincipal.ts";
import { withRealmTransaction } from "./withRealmTransaction.ts";

/**
 * Reads the session of the request.
 */
export function readCurrentSession(context: RequestContext): Promise<Session> {
  return withRealmTransaction(context, {
    realm: realmOfPrincipal(context),
    work: (transaction) => loadCurrentSession(context, transaction),
  });
}
