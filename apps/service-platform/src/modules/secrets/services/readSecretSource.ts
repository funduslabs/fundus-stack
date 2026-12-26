import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import type { ISecretSourceId } from "../interfaces/ISecretSourceId.ts";
import { findSecretSourceById } from "../repositories/findSecretSourceById.ts";
import { permittedSourceTenantOf } from "./permittedSourceTenantOf.ts";

/**
 * Reads a source for somebody who manages sources.
 *
 * @param context - The context of the request.
 * @param input - The id of the source.
 * @returns The source, `403` without `platform.manage_secrets`, or `404`.
 */
export async function readSecretSource(
  context: IRequestContext,
  input: ISecretSourceId,
): Promise<IResult<ISecretSource, IRequestError>> {
  const tenant = await permittedSourceTenantOf(context);
  if (!tenant.isOk) return tenant;
  const source = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findSecretSourceById(transaction, input),
  });
  return source === undefined ? err(notFoundError("The secret source")) : ok(source);
}
