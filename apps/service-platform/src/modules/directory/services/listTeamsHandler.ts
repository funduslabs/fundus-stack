import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toTeamResource } from "./toTeamResource.ts";
import { listTeams } from "./listTeams.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListTeamsRequest } from "../interfaces/IListTeamsRequest.ts";

/**
 * `GET /organization/teams`: a page of the teams the principal may see.
 *
 * @param context - The request, with the caller, its tenant and the URL the page links build on.
 * @param input - The filter, sort, page and `fields` parameters, and the operations of access.
 * @returns The `200` answer with the page, or why the query was refused.
 */
export async function listTeamsHandler(
  context: IRequestContext,
  input: IListTeamsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const page = await listTeams(context, input);
  if (!page.isOk) return page;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.value.rows.map((team) =>
        applySparseFieldsets({ resource: toTeamResource(context, team), fieldsets }),
      ),
      url: context.url,
      total: page.value.total,
      ...(page.value.nextCursor === undefined ? {} : { nextCursor: page.value.nextCursor }),
      ...(page.value.previousCursor === undefined ? {} : { previousCursor: page.value.previousCursor }),
    }),
  });
}
