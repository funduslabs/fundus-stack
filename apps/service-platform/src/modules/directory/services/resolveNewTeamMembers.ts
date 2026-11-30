import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ResolveTeamMembersInput } from "../interfaces/ResolveTeamMembersInput.ts";
import type { TeamMemberReference } from "../interfaces/TeamMemberReference.ts";
import { toTeamMemberReference } from "../mappers/toTeamMemberReference.ts";
import { findUserIds } from "../repositories/findUserIds.ts";

/**
 * The members a linkage document adds to a team. Each must be a user of
 * the organization; anything else (another type, an unknown id, service
 * accounts until they exist) is `422` with the pointer of its entry.
 */
export async function resolveNewTeamMembers(
  _context: RequestContext,
  input: ResolveTeamMembersInput,
): Promise<TeamMemberReference[]> {
  const identifiers = input.document.data ?? [];
  const references = identifiers.map((identifier) => toTeamMemberReference(identifier));
  const userIds = references.flatMap((reference) =>
    reference?.memberType === "user" ? [reference.memberId] : [],
  );
  const existing = new Set(await findUserIds(input.transaction, { userIds }));
  const unknown = references.findIndex(
    (reference) => reference === undefined || !existing.has(reference.memberId),
  );
  if (unknown !== -1) {
    throw new FundusError("validation_failed", "Only users of the organization can be added.", {
      status: 422,
      details: { source: { pointer: `/data/${unknown}` } },
    });
  }
  return references.filter((reference) => reference !== undefined);
}
