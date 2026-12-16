import { createResourceDocument, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { toDeletionConfirmationResource } from "../mappers/toDeletionConfirmationResource.ts";
import { confirmTenantDeletion } from "../services/confirmTenantDeletion.ts";

/**
 * `POST /deletion-confirmations`: a service confirms that it has deleted the
 * data of a tenant; `201` the first time, `200` for a repetition. The body
 * only names what is confirmed; who confirms comes from the credential.
 */
export async function createDeletionConfirmationHandler(context: RequestContext): Promise<OperationResult> {
  const result = await confirmTenantDeletion(context);
  return {
    status: result.kind === "recorded" ? 201 : 200,
    document: createResourceDocument({ resource: toDeletionConfirmationResource(result.confirmation) }),
  };
}
