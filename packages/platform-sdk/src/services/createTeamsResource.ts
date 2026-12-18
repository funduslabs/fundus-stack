import { type IResult } from "@fundusstack/core";
import {
  type IApiError,
  jsonApiAccept,
  listQuery,
  type IRequestSettings,
  signalOption,
} from "@fundusstack/api-client";
import { listOperations } from "./listOperations.ts";
import { readPages } from "./readPages.ts";
import { readResource } from "./readResource.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import { requireId } from "./requireId.ts";
import { toTeamMember } from "./toTeamMember.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamMember } from "../interfaces/TeamMember.ts";
import type { TeamsResource } from "../interfaces/TeamsResource.ts";

/** The teams of the organisation (`/organization/teams`) and their members, read-only. */
export function createTeamsResource(api: PlatformApi): TeamsResource {
  const operation = "GET /organization/teams";
  /** One page of the direct members of a team. */
  const membersPage = async (
    id: string,
    input: (PageSizeInput & IRequestSettings) | undefined,
    after: string | undefined,
  ): Promise<IResult<PlatformPage<TeamMember>, IApiError>> => {
    const checkedId = requireId(id, "team");
    if (!checkedId.isOk) return checkedId;
    const query = listQuery(input, after);
    if (!query.isOk) return query;
    return readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/teams/{id}/relationships/members", {
          params: { path: { id: checkedId.value }, query: query.value },
          headers: jsonApiAccept,
          ...signalOption(input?.signal),
        }),
      "GET /organization/teams/{id}/relationships/members",
      toTeamMember,
    );
  };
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
        (value) => toResource<Team>(value, { operation, type: "teams" }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "team");
      if (!checkedId.isOk) return checkedId;
      return readResource<Team>(
        () =>
          api.GET("/api/platform/v1/organization/teams/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/teams/{id}", type: "teams" },
      );
    },
    members: (id, input) => readPages((after) => membersPage(id, input, after)),
    membersPage: (id, input) => membersPage(id, input, input?.after),
  };
}
