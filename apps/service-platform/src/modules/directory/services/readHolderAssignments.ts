import { hasTenantPermission, notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { listSubjectAssignments, type Assignment } from "../../access/index.ts";
import type { HolderAssignmentsInput } from "../interfaces/HolderAssignmentsInput.ts";
import { findTeamById } from "../repositories/findTeamById.ts";
import { findUserById } from "../repositories/findUserById.ts";

/**
 * The roles or permissions given directly to a user or team. Needs
 * `platform.view_access`; a missing or denied subject is `404`.
 */
export async function readHolderAssignments(
  context: RequestContext,
  input: HolderAssignmentsInput,
): Promise<Assignment[]> {
  const tenantId = requestTenantOf(context).id;
  const { holder } = input;
  const description = holder.type === "user" ? "The user" : "The team";
  if (!(await hasTenantPermission(context, { permission: "platform.view_access" }))) {
    throw notFoundError(description);
  }
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const exists =
        holder.type === "user"
          ? (await findUserById(transaction, { userId: holder.id })) !== undefined
          : (await findTeamById(transaction, { teamId: holder.id })) !== undefined;
      if (!exists) throw notFoundError(description);
      return listSubjectAssignments(context, { transaction, subject: holder, kind: input.kind });
    },
  });
}
