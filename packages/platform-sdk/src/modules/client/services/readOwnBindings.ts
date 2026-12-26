import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { ISecretBinderContext } from "../interfaces/ISecretBinderContext.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";

/**
 * The bindings of the service itself, of one object or of all. The filter
 * names the service: with rights on a folder it also sees those of others.
 *
 * @param context - What the binder shares.
 * @param tenantId - The tenant.
 * @param object - The object; absent for every binding of the service.
 * @returns The bindings.
 */
export async function readOwnBindings(
  context: ISecretBinderContext,
  tenantId: string,
  object?: string,
): Promise<IResult<readonly ISecretBinding[], IApiError>> {
  const consumer = [context.input.serviceAccountId];
  const filter = object === undefined ? { consumer } : { consumer, object: [object] };
  const bindings: ISecretBinding[] = [];
  for await (const binding of context.bindingsOf(tenantId).list({ filter, pageSize: 200 })) {
    if (!binding.isOk) return binding;
    bindings.push(binding.value);
  }
  return ok(bindings);
}
