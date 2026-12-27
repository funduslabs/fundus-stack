import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateSecretSourceRequest } from "../interfaces/IUpdateSecretSourceRequest.ts";
import { checkedSourceResultOf } from "./checkedSourceResultOf.ts";
import { updateSecretSource } from "./updateSecretSource.ts";

/**
 * `updateSecretSource`: changes a source.
 *
 * @param context - The context of the request.
 * @param input - The validated path, headers and document.
 * @returns `200` with the source.
 */
export async function updateSecretSourceHandler(
  context: IRequestContext,
  input: IUpdateSecretSourceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { id: documentId, attributes } = input.body.data;
  const updated = await updateSecretSource(context, {
    sourceId: input.path.id,
    documentId,
    attributes,
    ifMatch: input.headers["if-match"],
  });
  return updated.isOk ? ok(checkedSourceResultOf(200, updated.value)) : updated;
}
