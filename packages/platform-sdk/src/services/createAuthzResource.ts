import { type IApiError, jsonApiAccept } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { platformError } from "../errors/platformError.ts";
import { consistencyHeader } from "./consistencyHeader.ts";
import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { readPlatformDocument } from "./readPlatformDocument.ts";
import { readPages } from "./readPages.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";
import { toResource } from "./toResource.ts";
import { JSON_API_CONTENT } from "../constants/JSON_API_CONTENT.ts";
import { readZedToken } from "./readZedToken.ts";
import type { IAuthzResource } from "../interfaces/IAuthzResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IEvaluation } from "../interfaces/IEvaluation.ts";
import type { IRelationship } from "../interfaces/IRelationship.ts";
import type { IRelationshipFilter } from "../interfaces/IRelationshipFilter.ts";

/** Most checks of one evaluation. */
const MAX_CHECKS = 500;

/** The operations, as errors about their answers name them. */
const EVALUATE = "POST /authz/evaluations";
const EVALUATE_SUBJECTS = "POST /authz/subject-evaluations";
const LIST_RESOURCES = "GET /authz/resources";
const LIST_SUBJECT_RESOURCES = "GET /authz/subject-resources";
const LIST_RELATIONSHIPS = "GET /authz/relationships";

/**
 * The authorisation API of a platform client (ADR G-0012 §6): JSON:API
 * on `/authz/*`, `Fundus-Consistency` on reads, the `Fundus-ZedToken` of
 * writes returned, lists as async iterables over every page.
 */
export function createAuthzResource(api: IPlatformApi): IAuthzResource {
  const evaluate: IAuthzResource["evaluate"] = async ({ checks, consistency }) => {
    if (checks.length < 1 || checks.length > MAX_CHECKS) {
      return err(
        platformError("bad_request", `An evaluation takes 1 to ${MAX_CHECKS} checks, not ${checks.length}.`),
      );
    }
    const isAboutSubjects = checks.some((check) => check.subject !== undefined);
    const operation = isAboutSubjects ? EVALUATE_SUBJECTS : EVALUATE;
    const type = isAboutSubjects ? "subject-evaluations" : "evaluations";
    const params = { header: consistencyHeader(consistency) };
    const asked = checks.map(({ resource, permission, subject }) => ({
      resource,
      permission,
      ...(subject === undefined ? {} : { subject }),
    }));
    const results = await readPlatformDocument(
      () =>
        isAboutSubjects
          ? api.POST("/api/platform/v1/authz/subject-evaluations", {
              params,
              headers: JSON_API_CONTENT,
              body: { data: { type: "subject-evaluations", attributes: { checks: asked } } },
            })
          : api.POST("/api/platform/v1/authz/evaluations", {
              params,
              headers: JSON_API_CONTENT,
              body: { data: { type: "evaluations", attributes: { checks: asked } } },
            }),
      operation,
      (value) => {
        const evaluation = toResource<IEvaluation>(value, { operation, type });
        return evaluation.isOk ? ok(evaluation.value.results) : evaluation;
      },
    );
    if (!results.isOk) return results;
    if (!Array.isArray(results.value)) return err(malformedAnswer(operation));
    if (results.value.length !== checks.length) {
      return err({
        ...platformError(
          "internal",
          `The platform answered ${results.value.length} results to ${checks.length} checks.`,
        ),
        status: 502,
      });
    }
    return ok(results.value.map((result) => result.isAllowed));
  };

  return {
    evaluate,
    check: async ({ consistency, ...check }) => {
      const allowed = await evaluate({
        checks: [check],
        ...(consistency === undefined ? {} : { consistency }),
      });
      return allowed.isOk ? ok(allowed.value[0] === true) : allowed;
    },
    listResources: (input) => {
      const { subject } = input;
      const operation = subject === undefined ? LIST_RESOURCES : LIST_SUBJECT_RESOURCES;
      const type = subject === undefined ? "resources" : "subject-resources";
      return readPages((after) => {
        const params = {
          header: consistencyHeader(input.consistency),
          query: {
            "filter[type]": input.type,
            "filter[permission]": input.permission,
            ...(input.pageSize === undefined ? {} : { "page[size]": input.pageSize }),
            ...(after === undefined ? {} : { "page[after]": after }),
          },
        };
        return readResourcePage(
          () =>
            subject === undefined
              ? api.GET("/api/platform/v1/authz/resources", { params, headers: jsonApiAccept })
              : api.GET("/api/platform/v1/authz/subject-resources", {
                  params: { ...params, query: { ...params.query, "filter[subject]": subject } },
                  headers: jsonApiAccept,
                }),
          operation,
          (value) => {
            const resource = toResource<{ id: string }>(value, { operation, type });
            return resource.isOk ? ok(resource.value.id) : resource;
          },
        );
      });
    },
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
      const answered = await answerOf(
        api.POST("/api/platform/v1/authz/relationship-updates", {
          params: { header: idempotencyKey === undefined ? {} : { "Idempotency-Key": idempotencyKey } },
          headers: JSON_API_CONTENT,
          body: { data: { type: "relationship-updates", attributes: { updates: [...updates] } } },
        }),
      );
      if (!answered.isOk) return answered;
      const { error, response } = answered.value;
      if (!response.ok) return err(toPlatformError(response, error));
      return readZedToken(response);
    },
    deleteRelationships: async (input) => {
      const answered = await answerOf(
        api.DELETE("/api/platform/v1/authz/relationships", {
          params: {
            query: { ...relationshipFilterQuery(input), "filter[resourceType]": input.resourceType },
          },
          headers: jsonApiAccept,
        }),
      );
      if (!answered.isOk) return answered;
      const { error, response } = answered.value;
      if (!response.ok) return err(toPlatformError(response, error));
      return readZedToken(response);
    },
  };
}

/** A `relationships` resource as the relationship it describes; its id repeats its attributes. */
function toRelationship(value: unknown): IResult<IRelationship, IApiError> {
  const resource = toResource<IRelationship & { id: string }>(value, {
    operation: LIST_RELATIONSHIPS,
    type: "relationships",
  });
  if (!resource.isOk) return resource;
  const { id: _id, ...relationship } = resource.value;
  return ok(relationship);
}

/** The `filter[…]` query parameters of a relationship filter. */
function relationshipFilterQuery(filter: IRelationshipFilter): Record<string, string> {
  return {
    ...(filter.resourceType === undefined ? {} : { "filter[resourceType]": filter.resourceType }),
    ...(filter.resourceId === undefined ? {} : { "filter[resourceId]": filter.resourceId }),
    ...(filter.relation === undefined ? {} : { "filter[relation]": filter.relation }),
    ...(filter.subject === undefined ? {} : { "filter[subject]": filter.subject }),
  };
}
