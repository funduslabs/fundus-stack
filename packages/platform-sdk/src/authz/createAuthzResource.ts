import { FundusError } from "@funduslabs/core";
import { answerOf } from "../http/answerOf.ts";
import { consistencyHeader } from "../http/consistencyHeader.ts";
import { malformedAnswer } from "../http/malformedAnswer.ts";
import { nextCursor } from "../http/nextCursor.ts";
import { readPages } from "../http/readPages.ts";
import { readZedToken } from "../http/readZedToken.ts";
import { toPlatformError } from "../http/toPlatformError.ts";
import type { AuthzResource } from "../interfaces/AuthzResource.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { RelationshipFilter } from "../interfaces/RelationshipFilter.ts";

/** Most checks of one evaluation. */
const MAX_CHECKS = 500;

/**
 * The authorisation API of a platform client (ADR G-0012 §6): plain JSON
 * on `/authz/*`, `Fundus-Consistency` on reads, the `Fundus-ZedToken` of
 * writes returned, lists as async iterables over every page.
 */
export function createAuthzResource(api: PlatformApi): AuthzResource {
  const evaluate: AuthzResource["evaluate"] = async ({ checks, consistency }) => {
    if (checks.length < 1 || checks.length > MAX_CHECKS) {
      throw new FundusError(
        "bad_request",
        `An evaluation takes 1 to ${MAX_CHECKS} checks, not ${checks.length}.`,
      );
    }
    const { data, error, response } = await answerOf(
      api.POST("/api/platform/v1/authz/evaluations", {
        params: { header: consistencyHeader(consistency) },
        body: {
          items: checks.map((check) => ({
            resource: check.resource,
            permission: check.permission,
            ...(check.subject === undefined ? {} : { subject: check.subject }),
          })),
        },
      }),
    );
    if (data === undefined) throw toPlatformError(response, error);
    if (!Array.isArray(data.results)) throw malformedAnswer("POST /authz/evaluations");
    if (data.results.length !== checks.length) {
      throw new FundusError(
        "internal",
        `The platform answered ${data.results.length} results to ${checks.length} checks.`,
      );
    }
    return data.results.map((result) => result.allowed === true);
  };

  return {
    evaluate,
    check: async ({ consistency, ...check }) => {
      const [allowed] = await evaluate({
        checks: [check],
        ...(consistency === undefined ? {} : { consistency }),
      });
      return allowed === true;
    },
    listResources: (input) =>
      readPages(async (after) => {
        const { data, error, response } = await answerOf(
          api.GET("/api/platform/v1/authz/resources", {
            params: {
              header: consistencyHeader(input.consistency),
              query: {
                "filter[type]": input.type,
                "filter[permission]": input.permission,
                ...(input.subject === undefined ? {} : { "filter[subject]": input.subject }),
                ...(input.pageSize === undefined ? {} : { "page[size]": input.pageSize }),
                ...(after === undefined ? {} : { "page[after]": after }),
              },
            },
          }),
        );
        if (data === undefined) throw toPlatformError(response, error);
        if (!Array.isArray(data.resourceIds)) throw malformedAnswer("GET /authz/resources");
        return { items: data.resourceIds, after: nextCursor(data.links?.next, "GET /authz/resources") };
      }),
    listRelationships: (input = {}) =>
      readPages(async (after) => {
        const { data, error, response } = await answerOf(
          api.GET("/api/platform/v1/authz/relationships", {
            params: {
              header: consistencyHeader(input.consistency),
              query: {
                ...relationshipFilterQuery(input),
                ...(input.pageSize === undefined ? {} : { "page[size]": input.pageSize }),
                ...(after === undefined ? {} : { "page[after]": after }),
              },
            },
          }),
        );
        if (data === undefined) throw toPlatformError(response, error);
        if (!Array.isArray(data.relationships)) throw malformedAnswer("GET /authz/relationships");
        return { items: data.relationships, after: nextCursor(data.links?.next, "GET /authz/relationships") };
      }),
    updateRelationships: async ({ updates, idempotencyKey }) => {
      const { error, response } = await answerOf(
        api.PATCH("/api/platform/v1/authz/relationships", {
          params: { header: idempotencyKey === undefined ? {} : { "Idempotency-Key": idempotencyKey } },
          body: { updates: [...updates] },
        }),
      );
      if (!response.ok) throw toPlatformError(response, error);
      return readZedToken(response);
    },
    deleteRelationships: async (input) => {
      const { error, response } = await answerOf(
        api.DELETE("/api/platform/v1/authz/relationships", {
          params: {
            query: { ...relationshipFilterQuery(input), "filter[resourceType]": input.resourceType },
          },
        }),
      );
      if (!response.ok) throw toPlatformError(response, error);
      return readZedToken(response);
    },
  };
}

/** The `filter[…]` query parameters of a relationship filter. */
function relationshipFilterQuery(filter: RelationshipFilter): Record<string, string> {
  return {
    ...(filter.resourceType === undefined ? {} : { "filter[resourceType]": filter.resourceType }),
    ...(filter.resourceId === undefined ? {} : { "filter[resourceId]": filter.resourceId }),
    ...(filter.relation === undefined ? {} : { "filter[relation]": filter.relation }),
    ...(filter.subject === undefined ? {} : { "filter[subject]": filter.subject }),
  };
}
