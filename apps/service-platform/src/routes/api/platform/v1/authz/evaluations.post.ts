import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../services/readValidatedHeaders.ts";
import { readValidatedQuery } from "../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { evaluateHandler } from "../../../../../modules/access/services/evaluateHandler.ts";
import { evaluateHeadersSchema } from "../../../../../modules/access/schemas/evaluateHeadersSchema.ts";
import { evaluationsCreateDocumentSchema } from "../../../../../modules/access/schemas/evaluationsCreateDocumentSchema.ts";
import { evaluationsDocumentSchema } from "../../../../../modules/access/schemas/evaluationsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "evaluate",
    tags: ["authz"],
    summary: "Evaluate permissions of the caller",
    description:
      "Evaluates the 1 to 500 checks of one `evaluations` resource for the caller itself, the `sub` of its token, and returns one result per check, in order; nothing is stored, so the answer is `200`. A check names no subject (`400`); ask about another subject with `POST /authz/subject-evaluations`. A list of many visible resources uses a tenant-filtered SQL page plus one evaluation with a check per row. Every resource type carries the tenant relation; the tenant is the caller's. A check on a resource of a product that is not enabled for the tenant is not allowed. The relations internal to the schema are a bad request for every caller (`400`): `tenant` `assigned_<permission>` and every permission of `role`; ask for the permission on `tenant`.",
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
      operationId: "evaluate",
      security: [["productJwt"]],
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
    return evaluateHandler(orThrowHttpError(readRequestContext(event)), { headers, body });
  },
});
