import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toTeamResource } from "../mappers/toTeamResource.ts";
import { listTeams } from "../services/listTeams.ts";

/**
 * `GET /organization/teams`: a page of the teams the principal may see.
 */
export const listTeamsHandler: OperationHandler<"listTeams"> = async (context, input) => {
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
};
