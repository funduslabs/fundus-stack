import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { listAuthorizedResourcesHeadersSchema } from "../../../../../modules/access/schemas/listAuthorizedResourcesHeadersSchema.ts";
import { listSubjectResourcesHandler } from "../../../../../modules/access/services/listSubjectResourcesHandler.ts";
import { listSubjectResourcesQuerySchema } from "../../../../../modules/access/schemas/listSubjectResourcesQuerySchema.ts";
import { subjectResourcesListDocumentSchema } from "../../../../../modules/access/schemas/subjectResourcesListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listSubjectResources",
    tags: ["authz"],
    summary: "List resource ids any subject has a permission on",
    description:
      "Like `GET /authz/resources`, for the subject of `filter[subject]`, among the same resources. A subject of another tenant has none, and a type of a product that is not enabled for the tenant lists none. The relations internal to the schema are a bad request for every caller (`400`): `tenant` `assigned_<permission>` and every permission of `role`; ask for the permission on `tenant`. It needs `platform.check_access`, which holders of `platform.view_access` and the service accounts of enabled services have (`403` `permission_missing`).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      {
        name: "filter[type]",
        in: "query",
        required: true,
        schema: { type: "string", pattern: "^[a-z0-9_/-]+$", examples: ["gateway/server"] },
      },
      {
        name: "filter[permission]",
        in: "query",
        required: true,
        schema: { type: "string", pattern: "^[a-z0-9_]+$" },
      },
      {
        name: "filter[subject]",
        in: "query",
        required: true,
        schema: { $ref: "#/components/schemas/SubjectRef" },
      },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      { name: "fields[subject-resources]", in: "query", schema: { type: "string" } },
      { $ref: "#/components/parameters/Consistency" },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/SubjectResourcesListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/AuthzForbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.check_access",
  },
});

/** `GET /authz/subject-resources`: List resource ids any subject has a permission on. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listSubjectResources",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: subjectResourcesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listSubjectResourcesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, listAuthorizedResourcesHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await listSubjectResourcesHandler(context.value, {
      query: query.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
