import { readValidatedHeaders, readValidatedQuery, readValidatedRequestBody } from "@funduslabs/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import {
  evaluateHandler,
  evaluateHeadersSchema,
  evaluationRequestSchema,
  evaluationResultSchema,
} from "../../../../../modules/access/index.ts";
import { emptyQuerySchema } from "../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "evaluate",
    tags: ["authz"],
    summary: "Evaluate permissions",
    description:
      "Plain JSON. Evaluates 1 to 500 checks and returns one result per item, in order; nothing is stored, so the answer is `200`. A list of many visible resources uses a tenant-filtered SQL page plus one evaluation with an item per row. Every resource type carries the tenant relation; the tenant is the caller's. Asking about another subject without `platform.view_access` is a `403` (`permission_not_held`), not a `404`: nothing is hidden.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Consistency" }],
    requestBody: {
      required: true,
      content: { "application/json": { schema: { $ref: "#/components/schemas/EvaluationRequest" } } },
    },
    responses: {
      "200": {
        description: "OK",
        content: { "application/json": { schema: { $ref: "#/components/schemas/EvaluationResult" } } },
      },
      "400": { $ref: "#/components/responses/AuthzBadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/AuthzForbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "self; another subject needs platform.view_access or a product principal",
  },
});

/** `POST /authz/evaluations`: Evaluate permissions. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "evaluate",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
      errorFormat: { kind: "jsonApi", contentType: "application/json" },
    }),
    operationResponses({ "200": { contentType: "application/json", schema: evaluationResultSchema } }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, evaluateHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: "application/json",
      schema: evaluationRequestSchema,
    });
    return evaluateHandler(readRequestContext(event), { headers, body });
  },
});
