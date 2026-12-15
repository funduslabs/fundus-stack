import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import {
  evaluateHandler,
  evaluateHeadersSchema,
  evaluationsCreateDocumentSchema,
  evaluationsDocumentSchema,
} from "../../../../../modules/access/index.ts";
import { emptyQuerySchema } from "../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "evaluate",
    tags: ["authz"],
    summary: "Evaluate permissions",
    description:
      "Evaluates the 1 to 500 checks of one `evaluations` resource and returns one result per check, in order; nothing is stored, so the answer is `200`. A list of many visible resources uses a tenant-filtered SQL page plus one evaluation with a check per row. Every resource type carries the tenant relation; the tenant is the caller's. A check on a resource of a product that is not enabled for the tenant is not allowed. Asking about another subject without `platform.view_access` is a `403` (`permission_not_held`), not a `404`: nothing is hidden.",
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
      "403": { $ref: "#/components/responses/AuthzForbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "self",
  },
});

/** `POST /authz/evaluations`: Evaluate permissions. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "evaluate",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: evaluationsDocumentSchema } }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, evaluateHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: evaluationsCreateDocumentSchema,
    });
    return evaluateHandler(readRequestContext(event), { headers, body });
  },
});
