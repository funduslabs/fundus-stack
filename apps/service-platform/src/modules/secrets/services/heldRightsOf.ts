import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";
import { AUTHORIZATION_CONSISTENCY } from "../../../constants/AUTHORIZATION_CONSISTENCY.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { countAuthzCheck } from "../../../services/countAuthzCheck.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import { RIGHT_PERMISSIONS } from "../constants/RIGHT_PERMISSIONS.ts";
import { SECRET_RIGHTS } from "../constants/SECRET_RIGHTS.ts";
import type { IHeldRightsOfArgs } from "../interfaces/IHeldRightsOfArgs.ts";
import type { ISecretRight } from "../interfaces/ISecretRight.ts";

/**
 * The rights the caller holds on a folder or secret, so an interface offers
 * only what the caller can do.
 *
 * @param context - The context of the request.
 * @param input - The folder or secret.
 * @returns The rights, in the order of `SECRET_RIGHTS`.
 */
export async function heldRightsOf(
  context: IRequestContext,
  input: IHeldRightsOfArgs,
): Promise<IResult<ISecretRight[], IRequestError>> {
  const subject = subjectOf(context);
  if (subject === undefined) return ok([]);
  countAuthzCheck("bulk", AUTHORIZATION_CONSISTENCY);
  const checked = await checkBulkPermissions(useSpiceDb(), {
    checks: SECRET_RIGHTS.map((right) => ({
      resource: { type: input.type, id: input.id },
      permission: RIGHT_PERMISSIONS[right],
      subject,
    })),
    consistency: AUTHORIZATION_CONSISTENCY,
  });
  if (!checked.isOk) return err(spiceDbFailure(checked.error));
  const { allowed } = checked.value;
  return ok(SECRET_RIGHTS.filter((_right, index) => allowed[index] === true));
}
