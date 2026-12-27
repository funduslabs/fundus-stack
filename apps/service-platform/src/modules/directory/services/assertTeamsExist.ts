import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { findTeamIds } from "../repositories/findTeamIds.ts";
import { unknownTeamError } from "./unknownTeamError.ts";

/**
 * Refuses teams of `relationships.teams` that do not exist in the
 * transaction's tenant (`422`, pointing at the first unknown one).
 *
 * @param transaction - The open transaction of the tenant.
 * @param teamIds - The ids of the teams, in the order of the linkage.
 * @returns Nothing, or the refusal.
 */
export async function assertTeamsExist(
  transaction: ITenantTransaction,
  teamIds: readonly string[],
): Promise<IResult<void, IRequestError>> {
  const existing = new Set(await findTeamIds(transaction, { teamIds }));
  const unknown = teamIds.findIndex((id) => !existing.has(id));
  return unknown === -1 ? ok(undefined) : err(unknownTeamError(unknown));
}
