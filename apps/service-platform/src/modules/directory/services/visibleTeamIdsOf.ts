import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";
import { AUTHORIZATION_CONSISTENCY } from "../../../constants/AUTHORIZATION_CONSISTENCY.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { countAuthzCheck } from "../../../services/countAuthzCheck.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import type { IVisibleTeamIdsArgs } from "../interfaces/IVisibleTeamIdsArgs.ts";

/**
 * Which of some teams the principal may see (`team#view`), by the
 * strategy `lookupListVisibility` chose: among the ids it found, or with
 * one SpiceDB bulk check.
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The teams and the visibility.
 * @returns The ids of the visible ones, or the error of SpiceDB.
 */
export async function visibleTeamIdsOf(
  context: IRequestContext,
  input: IVisibleTeamIdsArgs,
): Promise<IResult<ReadonlySet<string>, IRequestError>> {
  const { teamIds, visibility } = input;
  if (visibility.kind === "ids") return ok(new Set(visibility.ids));
  const subject = subjectOf(context);
  if (subject === undefined || teamIds.length === 0) return ok(new Set());
  countAuthzCheck("bulk", AUTHORIZATION_CONSISTENCY);
  const checked = await checkBulkPermissions(useSpiceDb(), {
    checks: teamIds.map((id) => ({ resource: { type: "team", id }, permission: "view", subject })),
    consistency: AUTHORIZATION_CONSISTENCY,
  });
  if (!checked.isOk) return err(spiceDbFailure(checked.error));
  const { allowed } = checked.value;
  return ok(new Set(teamIds.filter((_id, index) => allowed[index] === true)));
}
