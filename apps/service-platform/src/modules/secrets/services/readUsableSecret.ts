import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { unknownReferenceError } from "../errors/unknownReferenceError.ts";
import type { IHeldRightsOfArgs } from "../interfaces/IHeldRightsOfArgs.ts";
import type { IUsableSecret } from "../interfaces/IUsableSecret.ts";
import { findReferencedSecret } from "./findReferencedSecret.ts";
import { heldRightsOf } from "./heldRightsOf.ts";

/**
 * Finds the secret a reference names and checks that the caller, the user
 * a service acts for, may use it. For a secret of a source the right on the
 * folder it backs decides; the source is not asked whether it exists.
 *
 * @param context - The context of the request.
 * @param reference - The reference.
 * @returns The secret, `422` when it does not exist or the caller may not see it, or `403` without `use`.
 */
export async function readUsableSecret(
  context: IRequestContext,
  reference: string,
): Promise<IResult<IUsableSecret, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const place = parseSecretUri(reference);
  const secret =
    place === undefined ? undefined : await findReferencedSecret(context, tenant.value.id, place);
  if (secret === undefined) return err(unknownReferenceError());
  const rights = await heldRightsOf(context, checkedObjectOf(secret));
  if (!rights.isOk) return rights;
  if (!rights.value.includes("list")) return err(unknownReferenceError());
  return rights.value.includes("use") ? ok(secret) : err(permissionMissingError());
}

/** What SpiceDB is asked about: the secret, or the folder a source backs. */
function checkedObjectOf(secret: IUsableSecret): IHeldRightsOfArgs {
  return secret.secretId === null
    ? { type: "secrets/folder", id: secret.folderId }
    : { type: "secrets/secret", id: secret.secretId };
}
