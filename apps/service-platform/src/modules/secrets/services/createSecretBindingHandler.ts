import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateSecretBindingRequest } from "../interfaces/ICreateSecretBindingRequest.ts";
import { createSecretBinding } from "./createSecretBinding.ts";
import { toSecretBindingResource } from "./toSecretBindingResource.ts";

/**
 * `createSecretBinding`: binds a secret to a service.
 *
 * @param context - The context of the request.
 * @param input - The validated document.
 * @returns `201` with the binding.
 */
export async function createSecretBindingHandler(
  context: IRequestContext,
  input: ICreateSecretBindingRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { attributes, relationships } = input.body.data;
  const binding = await createSecretBinding(context, {
    ...attributes,
    consumer: relationships?.consumer.data.id,
  });
  if (!binding.isOk) return binding;
  return ok(createResourceResult({ status: 201, resource: toSecretBindingResource(binding.value) }));
}
