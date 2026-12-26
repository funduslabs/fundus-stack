import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
  parseFieldsets,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetSecretBindingRequest } from "../interfaces/IGetSecretBindingRequest.ts";
import { readPermittedBinding } from "./readPermittedBinding.ts";
import { toSecretBindingResource } from "./toSecretBindingResource.ts";

/**
 * `getSecretBinding`: one binding.
 *
 * @param context - The context of the request.
 * @param input - The validated path and query.
 * @returns `200` with the binding.
 */
export async function getSecretBindingHandler(
  context: IRequestContext,
  input: IGetSecretBindingRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const binding = await readPermittedBinding(context, { bindingId: input.path.id, permission: "view" });
  if (!binding.isOk) return binding;
  return ok(
    createResourceResult({
      status: 200,
      resource: toSecretBindingResource(binding.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
