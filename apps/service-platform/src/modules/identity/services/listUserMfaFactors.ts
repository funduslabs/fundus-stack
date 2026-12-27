import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListUserMfaFactorsArgs } from "../interfaces/IListUserMfaFactorsArgs.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import { mfaFactorSortValueOf } from "./mfaFactorSortValueOf.ts";
import { listMfaFactorRows } from "../repositories/listMfaFactorRows.ts";

/**
 * Lists the authenticator apps of a user, oldest first. The caller checks
 * the access: the user itself is the `sub` of the session, an admin needs
 * `platform.manage_users`.
 *
 * @param context - The context of the request.
 * @param input - The user and the query of the page.
 * @returns The page, or why the query was refused.
 */
export async function listUserMfaFactors(
  context: IRequestContext,
  input: IListUserMfaFactorsArgs,
): Promise<IResult<IListPage<IMfaFactor>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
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
