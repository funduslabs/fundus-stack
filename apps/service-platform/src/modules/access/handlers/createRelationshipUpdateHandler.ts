import { createUuidV7 } from "@fundusstack/core";
import { createResourceDocument, type OperationResult } from "@fundusstack/server";
import { writeProductRelationships } from "../services/writeProductRelationships.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateRelationshipUpdateRequest } from "../interfaces/CreateRelationshipUpdateRequest.ts";

/**
 * `POST /authz/relationship-updates`: atomic relationship changes of a
 * product in its own namespace and tenant. The batch is one resource,
 * which is not stored; the ZedToken of the write is in the header.
 */
export async function createRelationshipUpdateHandler(
  context: RequestContext,
  input: CreateRelationshipUpdateRequest,
): Promise<OperationResult> {
  const zedToken = await writeProductRelationships(context, { batch: input.body.data.attributes });
  return {
    status: 201,
    headers: { "fundus-zedtoken": zedToken },
    document: createResourceDocument({ resource: { type: "relationship-updates", id: createUuidV7() } }),
  };
}
