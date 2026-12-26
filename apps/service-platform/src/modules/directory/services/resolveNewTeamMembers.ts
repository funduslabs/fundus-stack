import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IResolveNewTeamMembersArgs } from "../interfaces/IResolveNewTeamMembersArgs.ts";
import type { ITeamMemberReference } from "../interfaces/ITeamMemberReference.ts";
import { toTeamMemberReference } from "./toTeamMemberReference.ts";
import { findServiceAccountIds } from "../repositories/findServiceAccountIds.ts";
import { findUserIds } from "../repositories/findUserIds.ts";

/**
 * The members a linkage document adds to a team. Each must be a user or
 * service account of the organization; anything else (another type, an
 * unknown id) is `422` with the pointer of its entry.
 *
 * @param _context - The context of the request.
 * @param input - The transaction and the linkage document.
 * @returns The members, or the `422` of the first that cannot be added.
 */
export async function resolveNewTeamMembers(
  _context: IRequestContext,
  input: IResolveNewTeamMembersArgs,
): Promise<IResult<ITeamMemberReference[], IRequestError>> {
  const identifiers = input.document.data ?? [];
  const references = identifiers.map((identifier) => toTeamMemberReference(identifier));
  const idsOf = (memberType: ITeamMemberReference["memberType"]): string[] =>
    references.flatMap((reference) => (reference?.memberType === memberType ? [reference.memberId] : []));
  const existing = new Set([
    ...(await findUserIds(input.transaction, { userIds: idsOf("user") })).map((id) => `user:${id}`),
    ...(await findServiceAccountIds(input.transaction, { serviceAccountIds: idsOf("service_account") })).map(
      (id) => `service_account:${id}`,
    ),
  ]);
  const unknown = references.findIndex(
    (reference) => reference === undefined || !existing.has(`${reference.memberType}:${reference.memberId}`),
  );
  if (unknown !== -1) {
    return err({
      code: "validation_failed",
      detail: "Only users and service accounts of the organization can be added.",
      source: { pointer: `/data/${unknown}` },
    });
  }
  return ok(references.filter((reference) => reference !== undefined));
}
