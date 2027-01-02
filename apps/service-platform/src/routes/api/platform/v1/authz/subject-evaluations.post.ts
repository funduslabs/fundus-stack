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
import { createSubjectEvaluationHandler } from "../../../../../modules/access/services/createSubjectEvaluationHandler.ts";
import { createEvaluationHeadersSchema } from "../../../../../modules/access/schemas/createEvaluationHeadersSchema.ts";
import { subjectEvaluationsCreateDocumentSchema } from "../../../../../modules/access/schemas/subjectEvaluationsCreateDocumentSchema.ts";
import { subjectEvaluationsDocumentSchema } from "../../../../../modules/access/schemas/subjectEvaluationsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createSubjectEvaluation",
    tags: ["authz"],
    summary: "Evaluate permissions of any subject",
    description:
      "Like `POST /authz/evaluations`, but every check may name a `subject` (default: the caller). The checks of one `subject-evaluations` resource are answered in order; nothing is stored, so the answer is `200`. Resources are those of the tenant and of the installation, as there. A subject of another tenant is never allowed, and neither is a check on a resource of a product that is not enabled for the tenant. The relations internal to the schema are a bad request for every caller (`400`): `tenant` `assigned_<permission>` and every permission of `role`; ask for the permission on `tenant`. It needs `platform.check_access`, which holders of `platform.view_access` and the service accounts of enabled services have (`403` `permission_missing`).",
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
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: subjectEvaluationsDocumentSchema },
    }),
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
      schema: subjectEvaluationsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createSubjectEvaluationHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
