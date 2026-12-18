import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ListUserMfaFactorsInput } from "../interfaces/ListUserMfaFactorsInput.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";
import { mfaFactorSortValueOf } from "./mfaFactorSortValueOf.ts";
import { listMfaFactorRows } from "../repositories/listMfaFactorRows.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the authenticator apps of a user, oldest first. The caller checks
 * the access: the user itself is the `sub` of the session, an admin needs
 * `platform.manage_users`.
 */
export async function listUserMfaFactors(
  context: RequestContext,
  input: ListUserMfaFactorsInput,
): Promise<ListPage<MfaFactor>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query: input.query,
        sortable: [],
        defaultSort: [{ field: "createdAt", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: (request) => listMfaFactorRows(transaction, { ...request, subjectId: input.userId }),
        valueOf: mfaFactorSortValueOf,
      }),
  });
}
