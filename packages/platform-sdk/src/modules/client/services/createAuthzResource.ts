import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { consistencyHeader } from "./consistencyHeader.ts";
import { answerOf } from "./answerOf.ts";
import { evaluatePermissions } from "./evaluatePermissions.ts";
import { readPages } from "./readPages.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";
import { toResource } from "./toResource.ts";
import { JSON_API_CONTENT } from "../constants/JSON_API_CONTENT.ts";
import { readZedToken } from "./readZedToken.ts";
import type { IAuthzResource } from "../interfaces/IAuthzResource.ts";
import type { ICheckArgs } from "../interfaces/ICheckArgs.ts";
import type { IListRelationshipsArgs } from "../interfaces/IListRelationshipsArgs.ts";
import type { IListResourcesArgs } from "../interfaces/IListResourcesArgs.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { IRelationship } from "../interfaces/IRelationship.ts";
import type { IRelationshipDeletion } from "../interfaces/IRelationshipDeletion.ts";
import type { IRelationshipFilter } from "../interfaces/IRelationshipFilter.ts";
import type { IRelationshipsWritten } from "../interfaces/IRelationshipsWritten.ts";
import type { IUpdateRelationshipsArgs } from "../interfaces/IUpdateRelationshipsArgs.ts";
import { relationshipSchema } from "../schemas/relationshipSchema.ts";
import { authzResourceSchema } from "../schemas/authzResourceSchema.ts";

/** The operations, as errors about their answers name them. */
const LIST_RESOURCES = "GET /authz/resources";
const LIST_SUBJECT_RESOURCES = "GET /authz/subject-resources";
const LIST_RELATIONSHIPS = "GET /authz/relationships";

/**
 * The authorisation API of a platform client: JSON:API
 * on `/authz/*`, `Fundus-Consistency` on reads, the `Fundus-ZedToken` of
 * writes returned, lists as async iterables over every page.
 *
 * @param api - The platform API the requests go through.
 * @returns The authorisation resource with its checks, evaluations, lists and relationship writes.
 */
export function createAuthzResource(api: IPlatformApi): IAuthzResource {
  return {
    evaluate: (input) => evaluatePermissions(api, input),
    check: (input) => check(api, input),
    listResources: (input) => readPages((after) => resourcesPage(api, input, after)),
    listRelationships: (input = {}) => readPages((after) => relationshipsPage(api, input, after)),
    updateRelationships: (input) => updateRelationships(api, input),
    deleteRelationships: (input) => deleteRelationships(api, input),
  };
}

/** One check as an evaluation of one. */
async function check(api: IPlatformApi, input: ICheckArgs): Promise<IResult<boolean, IApiError>> {
  const { consistency, ...asked } = input;
  const allowed = await evaluatePermissions(api, {
    checks: [asked],
    ...(consistency === undefined ? {} : { consistency }),
  });
  return allowed.isOk ? ok(allowed.value[0] === true) : allowed;
}

/** One page of `GET /authz/resources` or, with a subject, `/authz/subject-resources`. */
function resourcesPage(
  api: IPlatformApi,
  input: IListResourcesArgs,
  after: string | undefined,
): Promise<IResult<IPlatformPage<string>, IApiError>> {
  const { subject } = input;
  const operation = subject === undefined ? LIST_RESOURCES : LIST_SUBJECT_RESOURCES;
  const type = subject === undefined ? "resources" : "subject-resources";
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
      const resource = toResource(value, { operation, type, schema: authzResourceSchema });
      return resource.isOk ? ok(resource.value.id) : resource;
    },
  );
}

/** One page of `GET /authz/relationships`. */
function relationshipsPage(
  api: IPlatformApi,
  input: IListRelationshipsArgs,
  after: string | undefined,
): Promise<IResult<IPlatformPage<IRelationship>, IApiError>> {
  return readResourcePage(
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
  );
}

/** `POST /authz/relationship-updates`: writes relationships and returns the `Fundus-ZedToken`. */
async function updateRelationships(
  api: IPlatformApi,
  input: IUpdateRelationshipsArgs,
): Promise<IResult<IRelationshipsWritten, IApiError>> {
  const { updates, idempotencyKey } = input;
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
}

/** `DELETE /authz/relationships`: deletes the relationships of a filter and returns the `Fundus-ZedToken`. */
async function deleteRelationships(
  api: IPlatformApi,
  input: IRelationshipDeletion,
): Promise<IResult<IRelationshipsWritten, IApiError>> {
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
}

/** A `relationships` resource as the relationship it describes; its id, which repeats its attributes, is dropped. */
function toRelationship(value: unknown): IResult<IRelationship, IApiError> {
  return toResource(value, {
    operation: LIST_RELATIONSHIPS,
    type: "relationships",
    schema: relationshipSchema,
  });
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
