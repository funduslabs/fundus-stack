import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AssignmentTarget } from "../interfaces/AssignmentTarget.ts";
import type { ResolvedTargets } from "../interfaces/ResolvedTargets.ts";
import type { ResolveTargetsInput } from "../interfaces/ResolveTargetsInput.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { resolvePermissionTargets } from "./resolvePermissionTargets.ts";
import { resolveRoleTargets } from "./resolveRoleTargets.ts";
import { validationError } from "./validationError.ts";

/**
 * Resolves the entries of a role or permission linkage document: each must
 * name a role of the organization or a permission of its catalogue (`422`
 * with the entry's pointer, or left out when taking away),
 * `meta.includeSubteams` is for teams only (`422`), and the built-in
 * `member` cannot be given or taken, since every active user holds it
 * (`409` `built_in_role`). Product permissions are given only with a
 * product being enabled for the organization (`409` `product_not_enabled`),
 * and a people-only one only to a user (`422` `people_only_permission`).
 *
 * @param context - The request.
 * @param input - The entries, the subject, the kind, the transaction and how to treat unknown entries.
 * @returns The targets with what they confer and the `owner` role, or the refusal of the first entry.
 */
export async function resolveAssignmentTargets(
  context: RequestContext,
  input: ResolveTargetsInput,
): Promise<IResult<ResolvedTargets, IRequestError>> {
  const entries = input.entries.map((entry, index): AssignmentTarget => ({
    id: entry.id,
    includeSubteams: entry.meta?.includeSubteams ?? false,
    pointer: `${input.pointer}/${index}`,
  }));
  const subteams = entries.find((entry) => entry.includeSubteams && input.subject.type !== "team");
  if (subteams !== undefined) {
    return err(
      validationError("includeSubteams is for teams only.", `${subteams.pointer}/meta/includeSubteams`),
    );
  }
  const ownerRoleId = await ownerRoleIdOf(context, input);
  if (!ownerRoleId.isOk) return ownerRoleId;
  const resolved =
    input.kind === "permission"
      ? await resolvePermissionTargets(context, input, entries)
      : await resolveRoleTargets(context, input, entries);
  if (!resolved.isOk) return resolved;
  return ok({ ...resolved.value, ownerRoleId: ownerRoleId.value });
}
