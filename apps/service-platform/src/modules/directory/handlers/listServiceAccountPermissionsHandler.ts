import type { OperationResult } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../access/index.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListServiceAccountPermissionsRequest } from "../interfaces/ListServiceAccountPermissionsRequest.ts";

/**
 * `GET /organization/service-accounts/{id}/relationships/permissions`: the permissions of a service account (linkage, direct assignments only).
 */
export async function listServiceAccountPermissionsHandler(
  context: RequestContext,
  input: ListServiceAccountPermissionsRequest,
): Promise<OperationResult> {
  const assignments = await readHolderAssignments(context, {
    holder: { type: "service_account", id: input.path.id },
    kind: "permission",
  });
  return {
    status: 200,
    document: { data: assignments.map((assignment) => toAssignedIdentifier(assignment)) },
  };
}
