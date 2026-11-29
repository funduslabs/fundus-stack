import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findUserById } from "../../directory/index.ts";
import type { MeOutcome } from "../interfaces/MeOutcome.ts";
import { listActiveMfaFactors } from "../repositories/listActiveMfaFactors.ts";
import { realmOfPrincipal } from "./realmOfPrincipal.ts";
import { withRealmTransaction } from "./withRealmTransaction.ts";

/**
 * Reads the user behind the request's credential. A principal that is no
 * user of the tenant is `404`.
 */
export async function readMe(context: RequestContext): Promise<MeOutcome> {
  const principal = context.principal;
  if (principal?.type !== "user")
    throw new FundusError("not_found", "The caller is no user.", { status: 404 });
  const me = await withRealmTransaction(context, {
    realm: realmOfPrincipal(context),
    work: async (transaction) => {
      const user = await findUserById(transaction, { userId: principal.id });
      const factors = await listActiveMfaFactors(transaction, { subjectId: principal.id });
      return user === undefined ? undefined : { user, mfaEnabled: factors.length > 0 };
    },
  });
  if (me === undefined) throw new FundusError("not_found", "The caller is no user.", { status: 404 });
  return me;
}
