import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../services/readValidatedHeaders.ts";
import { readValidatedQuery } from "../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { createSubjectEvaluationHandler } from "../../../../../modules/access/services/createSubjectEvaluationHandler.ts";
import { evaluateHeadersSchema } from "../../../../../modules/access/schemas/evaluateHeadersSchema.ts";
import { subjectEvaluationsCreateDocumentSchema } from "../../../../../modules/access/schemas/subjectEvaluationsCreateDocumentSchema.ts";
import { subjectEvaluationsDocumentSchema } from "../../../../../modules/access/schemas/subjectEvaluationsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createSubjectEvaluation",
    tags: ["authz"],
    summary: "Evaluate permissions of any subject",
    description:
      "Like `POST /authz/evaluations`, but every check may name a `subject` (default: the caller). The checks of one `subject-evaluations` resource are answered in order; nothing is stored, so the answer is `200`. A subject of another tenant is never allowed, and neither is a check on a resource of a product that is not enabled for the tenant. The relations internal to the schema are a bad request for every caller (`400`): `tenant` `assigned_<permission>` and every permission of `role`; ask for the permission on `tenant`. It needs `platform.check_access`, which holders of `platform.view_access` and the service accounts of enabled services have (`403` `permission_missing`).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Consistency" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/SubjectEvaluationsCreateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SubjectEvaluationsDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/AuthzForbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "platform.check_access",
  },
});

/** `POST /authz/subject-evaluations`: Evaluate permissions of any subject. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createSubjectEvaluation",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: subjectEvaluationsDocumentSchema },
    }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, evaluateHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: subjectEvaluationsCreateDocumentSchema,
    });
    return createSubjectEvaluationHandler(orThrowHttpError(readRequestContext(event)), { headers, body });
  },
});
