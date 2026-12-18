import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { Session } from "../interfaces/Session.ts";
import { loadCurrentSession } from "./loadCurrentSession.ts";
import { realmOfPrincipal } from "../../../services/realmOfPrincipal.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads the session of the request.
 */
export function readCurrentSession(context: RequestContext): Promise<Session> {
  return withRealmTransaction(context, {
    realm: orThrowHttpError(realmOfPrincipal(context)),
    work: (transaction) => loadCurrentSession(context, transaction),
  });
}
