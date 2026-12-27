import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
  parseFieldsets,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetSecretSourceRequest } from "../interfaces/IGetSecretSourceRequest.ts";
import { readSecretSource } from "./readSecretSource.ts";
import { toSecretSourceResource } from "./toSecretSourceResource.ts";

/**
 * `getSecretSource`: one source.
 *
 * @param context - The context of the request.
 * @param input - The validated path and query.
 * @returns `200` with the source.
 */
export async function getSecretSourceHandler(
  context: IRequestContext,
  input: IGetSecretSourceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const source = await readSecretSource(context, { sourceId: input.path.id });
  if (!source.isOk) return source;
  const resource = toSecretSourceResource(source.value);
  return ok(createResourceResult({ status: 200, resource, fieldsets: parseFieldsets(input.query) }));
}
