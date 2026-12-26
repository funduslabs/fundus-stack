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
import { deleteSecretBindingHandler } from "../../../../../modules/secrets/services/deleteSecretBindingHandler.ts";
import { deleteSecretBindingPathSchema } from "../../../../../modules/secrets/schemas/deleteSecretBindingPathSchema.ts";
import { deleteSecretBindingHeadersSchema } from "../../../../../modules/secrets/schemas/deleteSecretBindingHeadersSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteSecretBinding",
    tags: ["secrets"],
    summary: "End a binding",
    description:
      "The service no longer resolves the secret through it. For the service itself, with its own JWT, when the object is deleted or names another secret, and for whoever holds `use` or `manage` on the folder of the secret.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatchWhenSent" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-ends-access": true,
    "x-fundus-permission": "secrets/binding#manage",
    "x-fundus-events": ["platform.secret_binding.deleted"],
  },
});

/** `DELETE /secret-bindings/{id}`: ends a binding. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "deleteSecretBinding", security: [["productJwt"]] }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteSecretBindingPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteSecretBindingHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await deleteSecretBindingHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
