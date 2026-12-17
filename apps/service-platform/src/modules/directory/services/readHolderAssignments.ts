import type { ListPage } from "@fundusstack/server";
import { notFoundError, assertTenantPermission } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { readSubjectAssignmentPage } from "../../../services/readSubjectAssignmentPage.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { HolderAssignmentsInput } from "../interfaces/HolderAssignmentsInput.ts";
import { holderDescription } from "./holderDescription.ts";
import { holderFound } from "./holderFound.ts";

/**
 * A page of the roles or permissions given directly to a user, team or
 * service account, in the order of their id. Needs `platform.view_access`
 * (`403`); a missing subject is `404`.
 */
export async function readHolderAssignments(
  context: RequestContext,
  input: HolderAssignmentsInput,
): Promise<ListPage<Assignment>> {
  const tenantId = requestTenantOf(context).id;
  const { holder } = input;
  const description = holderDescription(holder);
  await assertTenantPermission(context, { permission: "platform.view_access" });
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      if (!(await holderFound(context, { transaction, holder }))) throw notFoundError(description);
      return readSubjectAssignmentPage(context, {
        transaction,
        subject: holder,
        kind: input.kind,
        query: input.query,
      });
    },
  });
}
