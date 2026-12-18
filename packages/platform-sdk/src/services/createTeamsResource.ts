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
import type { IPageSize } from "../interfaces/IPageSize.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamMember } from "../interfaces/ITeamMember.ts";
import type { ITeamsResource } from "../interfaces/ITeamsResource.ts";

/** The teams of the organisation (`/organization/teams`) and their members, read-only. */
export function createTeamsResource(api: IPlatformApi): ITeamsResource {
  const operation = "GET /organization/teams";
  /** One page of the direct members of a team. */
  const membersPage = async (
    id: string,
    input: (IPageSize & IRequestSettings) | undefined,
    after: string | undefined,
  ): Promise<IResult<IPlatformPage<ITeamMember>, IApiError>> => {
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
        (value) => toResource<ITeam>(value, { operation, type: "teams" }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "team");
      if (!checkedId.isOk) return checkedId;
      return readResource<ITeam>(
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
