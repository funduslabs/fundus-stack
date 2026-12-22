import { err, type IResult, ok } from "@fundusstack/core";
import { parseSecretUri } from "@fundusstack/secrets";
import type { IRequestError } from "@fundusstack/server";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { unknownReferenceError } from "../errors/unknownReferenceError.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import { findSecretByPlace } from "../repositories/findSecretByPlace.ts";
import { heldRightsOf } from "./heldRightsOf.ts";

/**
 * Reads the secret a reference names and checks that the caller, the user
 * a service acts for, may use it.
 *
 * @param context - The context of the request.
 * @param reference - The reference.
 * @returns The secret, `422` when it does not exist or the caller may not see it, or `403` without `use`.
 */
export async function readUsableSecret(
  context: IRequestContext,
  reference: string,
): Promise<IResult<ISecret, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const place = parseSecretUri(reference);
  if (place === undefined) return err(unknownReferenceError());
  const secret = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findSecretByPlace(transaction, place),
  });
  if (secret === undefined) return err(unknownReferenceError());
  const rights = await heldRightsOf(context, { type: "secrets/secret", id: secret.id });
  if (!rights.isOk) return rights;
  if (!rights.value.includes("list")) return err(unknownReferenceError());
  return rights.value.includes("use") ? ok(secret) : err(permissionMissingError());
}
