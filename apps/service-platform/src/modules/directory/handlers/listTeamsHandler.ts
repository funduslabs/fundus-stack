import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toTeamResource } from "../mappers/toTeamResource.ts";
import { listTeams } from "../services/listTeams.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListTeamsRequest } from "../interfaces/ListTeamsRequest.ts";

/**
 * `GET /organization/teams`: a page of the teams the principal may see.
 */
export async function listTeamsHandler(
  context: RequestContext,
  input: ListTeamsRequest,
): Promise<OperationResult> {
  const page = await listTeams(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((team) =>
        applySparseFieldsets({ resource: toTeamResource(context, team), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
