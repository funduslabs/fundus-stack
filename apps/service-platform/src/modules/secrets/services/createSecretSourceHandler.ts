import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateSecretSourceRequest } from "../interfaces/ICreateSecretSourceRequest.ts";
import { checkedSourceResultOf } from "./checkedSourceResultOf.ts";
import { createSecretSource } from "./createSecretSource.ts";

/**
 * `createSecretSource`: registers a source.
 *
 * @param context - The context of the request.
 * @param input - The validated document.
 * @returns `201` with the source and what it answered.
 */
export async function createSecretSourceHandler(
  context: IRequestContext,
  input: ICreateSecretSourceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { isMtlsEnabled, configurationUrl, ...attributes } = input.body.data.attributes;
  const created = await createSecretSource(context, {
    ...attributes,
    isMtlsEnabled: isMtlsEnabled ?? false,
    configurationUrl: configurationUrl ?? null,
  });
  return created.isOk ? ok(checkedSourceResultOf(201, created.value)) : created;
}
