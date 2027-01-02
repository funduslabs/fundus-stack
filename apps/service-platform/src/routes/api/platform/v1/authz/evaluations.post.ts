import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { createEvaluationHandler } from "../../../../../modules/access/services/createEvaluationHandler.ts";
import { createEvaluationHeadersSchema } from "../../../../../modules/access/schemas/createEvaluationHeadersSchema.ts";
import { evaluationsCreateDocumentSchema } from "../../../../../modules/access/schemas/evaluationsCreateDocumentSchema.ts";
import { evaluationsDocumentSchema } from "../../../../../modules/access/schemas/evaluationsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createEvaluation",
    tags: ["authz"],
    summary: "Evaluate permissions of the caller",
    description:
      "Evaluates the 1 to 500 checks of one `evaluations` resource for the caller itself, the `sub` of its token, and returns one result per check, in order; nothing is stored, so the answer is `200`. A check names no subject (`400`); ask about another subject with `POST /authz/subject-evaluations`. A list of many visible resources uses a tenant-filtered SQL page plus one evaluation with a check per row. Every resource type carries the tenant relation; the tenant is the caller's. A resource outside the tenant is answered like one that does not exist, except the resources of the installation that belong to no tenant, such as `product`. A check on a resource of a product that is not enabled for the tenant is not allowed. The relations internal to the schema are a bad request for every caller (`400`): `tenant` `assigned_<permission>` and every permission of `role`; ask for the permission on `tenant`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Consistency" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/EvaluationsCreateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/EvaluationsDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "self",
  },
});

/** `POST /authz/evaluations`: Evaluate permissions of the caller. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createEvaluation",
      security: [["productJwt"]],
    }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: evaluationsDocumentSchema } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createEvaluationHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: evaluationsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createEvaluationHandler(context.value, { headers: headers.value, body: body.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
