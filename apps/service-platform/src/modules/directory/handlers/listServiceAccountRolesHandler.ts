import type { OperationResult } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../access/index.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListServiceAccountRolesRequest } from "../interfaces/ListServiceAccountRolesRequest.ts";

/**
 * `GET /organization/service-accounts/{id}/relationships/roles`: the roles of a service account (linkage, direct assignments only).
 */
export async function listServiceAccountRolesHandler(
  context: RequestContext,
  input: ListServiceAccountRolesRequest,
): Promise<OperationResult> {
  const assignments = await readHolderAssignments(context, {
    holder: { type: "service_account", id: input.path.id },
    kind: "role",
  });
  return {
    status: 200,
    document: { data: assignments.map((assignment) => toAssignedIdentifier(assignment)) },
  };
}
