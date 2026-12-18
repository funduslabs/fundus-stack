import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { deleteProductRelationships } from "./deleteProductRelationships.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteRelationshipsRequest } from "../interfaces/DeleteRelationshipsRequest.ts";

/**
 * `DELETE /authz/relationships`: deletes a product's relationships of its
 * tenant by filter, answered with the ZedToken of the write.
 */
export async function deleteRelationshipsHandler(
  context: RequestContext,
  input: DeleteRelationshipsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const zedToken = await deleteProductRelationships(context, { query: input.query });
  if (!zedToken.isOk) return zedToken;
  return ok({ status: 204, headers: { "fundus-zedtoken": zedToken.value } });
}
