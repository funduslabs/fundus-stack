import { err, type IResult } from "@fundusstack/core";
import type { IListPage, IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { readSubjectAssignmentPage } from "../../../services/readSubjectAssignmentPage.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { HolderAssignmentsInput } from "../interfaces/HolderAssignmentsInput.ts";
import { holderDescription } from "./holderDescription.ts";
import { holderFound } from "./holderFound.ts";

/**
 * A page of the roles or permissions given directly to a user, team or
 * service account, in the order of their id. Needs `platform.view_access`
 * (`403`); a missing subject is `404`.
 *
 * @param context - The context of the request.
 * @param input - The holder, the kind and the validated query.
 * @returns The page, or why it cannot be read.
 */
export async function readHolderAssignments(
  context: RequestContext,
  input: HolderAssignmentsInput,
): Promise<IResult<IListPage<Assignment>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const { holder } = input;
  const permitted = await assertTenantPermission(context, { permission: "platform.view_access" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      if (!(await holderFound(context, { transaction, holder })))
        return err(notFoundError(holderDescription(holder)));
      return readSubjectAssignmentPage(context, {
        transaction,
        subject: holder,
        kind: input.kind,
        query: input.query,
      });
    },
  });
}
