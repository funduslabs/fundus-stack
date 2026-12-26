import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";
import { AUTHORIZATION_CONSISTENCY } from "../../../constants/AUTHORIZATION_CONSISTENCY.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { countAuthzCheck } from "../../../services/countAuthzCheck.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { subjectOf } from "../../../services/subjectOf.ts";

/**
 * Of these bindings, those through which the calling service may resolve a
 * secret, by the permission `resolve` in SpiceDB.
 *
 * @param context - The context of the request.
 * @param bindingIds - The bindings.
 * @returns The ids of the permitted ones.
 */
export async function permittedBindingIdsOf(
  context: IRequestContext,
  bindingIds: readonly string[],
): Promise<IResult<ReadonlySet<string>, IRequestError>> {
  const subject = subjectOf(context);
  if (subject === undefined || bindingIds.length === 0) return ok(new Set());
  countAuthzCheck("bulk", AUTHORIZATION_CONSISTENCY);
  const checked = await checkBulkPermissions(useSpiceDb(), {
    checks: bindingIds.map((id) => ({
      resource: { type: "secrets/binding", id },
      permission: "resolve",
      subject,
    })),
    consistency: AUTHORIZATION_CONSISTENCY,
  });
  if (!checked.isOk) return err(spiceDbFailure(checked.error));
  const { allowed } = checked.value;
  return ok(new Set(bindingIds.filter((_id, index) => allowed[index] === true)));
}
