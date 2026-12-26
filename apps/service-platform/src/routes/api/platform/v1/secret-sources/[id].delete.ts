import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { deleteSecretSourceHandler } from "../../../../../modules/secrets/services/deleteSecretSourceHandler.ts";
import { deleteSecretSourcePathSchema } from "../../../../../modules/secrets/schemas/deleteSecretSourcePathSchema.ts";
import { deleteSecretSourceHeadersSchema } from "../../../../../modules/secrets/schemas/deleteSecretSourceHeadersSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteSecretSource",
    tags: ["secrets"],
    summary: "Remove a secret source",
    description:
      "While a service uses a secret of the source, it is 409 `secret_in_use`, with the consumers in `meta.consumers` of the error; while a folder is backed by it, 409 `secret_source_has_folders`. Nothing changes in the source.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_secrets",
    "x-fundus-events": ["platform.secret_source.deleted"],
  },
});

/** `DELETE /secret-sources/{id}`: removes a secret source. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "deleteSecretSource", security: [["productJwt"]] }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteSecretSourcePathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteSecretSourceHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await deleteSecretSourceHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
