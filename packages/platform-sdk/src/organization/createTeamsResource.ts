import { jsonApiAccept } from "../http/jsonApiAccept.ts";
import { listOperations } from "../http/listOperations.ts";
import { listQuery } from "../http/listQuery.ts";
import { readPages } from "../http/readPages.ts";
import { readResource } from "../http/readResource.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { signalOption } from "../http/signalOption.ts";
import { requireId } from "../http/requireId.ts";
import { toResource } from "../http/toResource.ts";
import { toTeamMember } from "../http/toTeamMember.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";

import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { RequestOptions } from "../interfaces/RequestOptions.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamMember } from "../interfaces/TeamMember.ts";
import type { TeamsResource } from "../interfaces/TeamsResource.ts";

/** The teams of the organisation (`/organization/teams`) and their members, read-only. */
export function createTeamsResource(api: PlatformApi): TeamsResource {
  const operation = "GET /organization/teams";
  /** One page of the direct members of a team. */
  const membersPage = (
    id: string,
    input: (PageSizeInput & RequestOptions) | undefined,
    after: string | undefined,
  ): Promise<PlatformPage<TeamMember>> =>
    readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/teams/{id}/relationships/members", {
          params: { path: { id: requireId(id, "team") }, query: listQuery(input, after) },
          headers: jsonApiAccept,
          ...signalOption(input?.signal),
        }),
      "GET /organization/teams/{id}/relationships/members",
      toTeamMember,
    );
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/teams", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<Team>(value, { operation, type: "teams" }),
      ),
    ),
    get: (id, options) =>
      readResource<Team>(
        () =>
          api.GET("/api/platform/v1/organization/teams/{id}", {
            params: { path: { id: requireId(id, "team") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/teams/{id}", type: "teams" },
      ),
    members: (id, input) => readPages((after) => membersPage(id, input, after)),
    membersPage: (id, input) => membersPage(id, input, input?.after),
  };
}
