import { createResourceResult, type IOperationResult } from "@fundusstack/server-sdk/http";
import type { ICheckedSecretSource } from "../interfaces/ICheckedSecretSource.ts";
import { toSecretSourceResource } from "./toSecretSourceResource.ts";

/**
 * The answer with a source, and in `meta.state` what the source answered.
 *
 * @param status - The status of the answer.
 * @param checked - The source and its state.
 * @returns The operation result.
 */
export function checkedSourceResultOf(status: 200 | 201, checked: ICheckedSecretSource): IOperationResult {
  const { source, state } = checked;
  return createResourceResult({
    status,
    resource: toSecretSourceResource(source),
    ...(state === undefined ? {} : { meta: { state } }),
  });
}
