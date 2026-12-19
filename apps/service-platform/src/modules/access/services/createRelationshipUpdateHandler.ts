import { createUuidV7, type IResult, ok } from "@fundusstack/core";
import { createResourceDocument, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { writeProductRelationships } from "./writeProductRelationships.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateRelationshipUpdateRequest } from "../interfaces/ICreateRelationshipUpdateRequest.ts";

/**
 * `POST /authz/relationship-updates`: atomic relationship changes of a
 * product in its own namespace and tenant. The batch is one resource,
 * which is not stored; the ZedToken of the write is in the header.
 */
export async function createRelationshipUpdateHandler(
  context: IRequestContext,
  input: ICreateRelationshipUpdateRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const zedToken = await writeProductRelationships(context, { batch: input.body.data.attributes });
  if (!zedToken.isOk) return zedToken;
  return ok({
    status: 201,
    headers: { "fundus-zedtoken": zedToken.value },
    document: createResourceDocument({ resource: { type: "relationship-updates", id: createUuidV7() } }),
  });
}
