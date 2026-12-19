import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { deleteProductRelationships } from "./deleteProductRelationships.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteRelationshipsRequest } from "../interfaces/IDeleteRelationshipsRequest.ts";

/**
 * `DELETE /authz/relationships`: deletes a product's relationships of its
 * tenant by filter, answered with the ZedToken of the write.
 */
export async function deleteRelationshipsHandler(
  context: IRequestContext,
  input: IDeleteRelationshipsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const zedToken = await deleteProductRelationships(context, { query: input.query });
  if (!zedToken.isOk) return zedToken;
  return ok({ status: 204, headers: { "fundus-zedtoken": zedToken.value } });
}
