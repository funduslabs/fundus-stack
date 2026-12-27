import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { listQuery } from "../../api/services/listQuery.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import { listOperations } from "./listOperations.ts";
import { readPages } from "./readPages.ts";
import { readResource } from "./readResource.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import { requireId } from "./requireId.ts";
import { toTeamMember } from "./toTeamMember.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { IRelationshipPageRequest } from "../interfaces/IRelationshipPageRequest.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamMember } from "../interfaces/ITeamMember.ts";
import type { ITeamsResource } from "../interfaces/ITeamsResource.ts";
import { teamSchema } from "../schemas/teamSchema.ts";

/**
 * The teams of the organisation (`/organization/teams`) and their members, read-only.
 *
 * @param api - The platform API the requests go through.
 * @returns The teams resource.
 */
export function createTeamsResource(api: IPlatformApi): ITeamsResource {
  const operation = "GET /organization/teams";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/teams", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource(value, { operation, type: "teams", schema: teamSchema }),
      );
    }),
    get: (id, options) => getTeam(api, id, options),
    members: (id, input) => readPages((after) => membersPage(api, { id, input, after })),
    membersPage: (id, input) => membersPage(api, { id, input, after: input?.after }),
  };
}

/** `GET /organization/teams/{id}`: one team. */
async function getTeam(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<ITeam, IApiError>> {
  const checkedId = requireId(id, "team");
  if (!checkedId.isOk) return checkedId;
  return readResource(
    () =>
      api.GET("/api/platform/v1/organization/teams/{id}", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    { operation: "GET /organization/teams/{id}", type: "teams", schema: teamSchema },
  );
}

/** One page of the direct members of a team. */
async function membersPage(
  api: IPlatformApi,
  request: IRelationshipPageRequest,
): Promise<IResult<IPlatformPage<ITeamMember>, IApiError>> {
  const checkedId = requireId(request.id, "team");
  if (!checkedId.isOk) return checkedId;
  const query = listQuery(request.input, request.after);
  if (!query.isOk) return query;
  return readResourcePage(
    () =>
      api.GET("/api/platform/v1/organization/teams/{id}/relationships/members", {
        params: { path: { id: checkedId.value }, query: query.value },
        headers: jsonApiAccept,
        ...signalOption(request.input?.signal),
      }),
    "GET /organization/teams/{id}/relationships/members",
    toTeamMember,
  );
}
