import { jsonApiAccept } from "@funduslabs/api-client";
import { FundusError } from "@funduslabs/core";
import { consistencyHeader } from "../http/consistencyHeader.ts";
import {
  answerOf,
  malformedAnswer,
  readDocument,
  readPages,
  readResourcePage,
  toPlatformError,
  toResource,
} from "../http/platformJsonApi.ts";
import { jsonApiContent } from "../http/jsonApiContent.ts";
import { readZedToken } from "../http/readZedToken.ts";
import type { AuthzResource } from "../interfaces/AuthzResource.ts";
import type { components } from "../openapi/v1.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { Relationship } from "../interfaces/Relationship.ts";
import type { RelationshipFilter } from "../interfaces/RelationshipFilter.ts";

/** Most checks of one evaluation. */
const MAX_CHECKS = 500;

/** The operations, as errors about their answers name them. */
const EVALUATE = "POST /authz/evaluations";
const LIST_RESOURCES = "GET /authz/resources";
const LIST_RELATIONSHIPS = "GET /authz/relationships";

/** The attributes of an `evaluations` resource. */
type Evaluation = components["schemas"]["EvaluationsDocument"]["data"]["attributes"];

/**
 * The authorisation API of a platform client (ADR G-0012 §6): JSON:API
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
    const results = await readDocument(
      () =>
        api.POST("/api/platform/v1/authz/evaluations", {
          params: { header: consistencyHeader(consistency) },
          headers: jsonApiContent,
          body: {
            data: {
              type: "evaluations",
              attributes: {
                checks: checks.map((check) => ({
                  resource: check.resource,
                  permission: check.permission,
                  ...(check.subject === undefined ? {} : { subject: check.subject }),
                })),
              },
            },
          },
        }),
      EVALUATE,
      (value) => toResource<Evaluation>(value, { operation: EVALUATE, type: "evaluations" }).results,
    );
    if (!Array.isArray(results)) throw malformedAnswer(EVALUATE);
    if (results.length !== checks.length) {
      throw new FundusError(
        "internal",
        `The platform answered ${results.length} results to ${checks.length} checks.`,
      );
    }
    return results.map((result) => result.allowed === true);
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
      readPages((after) =>
        readResourcePage(
          () =>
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
              headers: jsonApiAccept,
            }),
          LIST_RESOURCES,
          (value) => toResource<{ id: string }>(value, { operation: LIST_RESOURCES, type: "resources" }).id,
        ),
      ),
    listRelationships: (input = {}) =>
      readPages((after) =>
        readResourcePage(
          () =>
            api.GET("/api/platform/v1/authz/relationships", {
              params: {
                header: consistencyHeader(input.consistency),
                query: {
                  ...relationshipFilterQuery(input),
                  ...(input.pageSize === undefined ? {} : { "page[size]": input.pageSize }),
                  ...(after === undefined ? {} : { "page[after]": after }),
                },
              },
              headers: jsonApiAccept,
            }),
          LIST_RELATIONSHIPS,
          toRelationship,
        ),
      ),
    updateRelationships: async ({ updates, idempotencyKey }) => {
      const { error, response } = await answerOf(
        api.POST("/api/platform/v1/authz/relationship-updates", {
          params: { header: idempotencyKey === undefined ? {} : { "Idempotency-Key": idempotencyKey } },
          headers: jsonApiContent,
          body: { data: { type: "relationship-updates", attributes: { updates: [...updates] } } },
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
          headers: jsonApiAccept,
        }),
      );
      if (!response.ok) throw toPlatformError(response, error);
      return readZedToken(response);
    },
  };
}

/** A `relationships` resource as the relationship it describes; its id repeats its attributes. */
function toRelationship(value: unknown): Relationship {
  const { id: _id, ...relationship } = toResource<Relationship & { id: string }>(value, {
    operation: LIST_RELATIONSHIPS,
    type: "relationships",
  });
  return relationship;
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
