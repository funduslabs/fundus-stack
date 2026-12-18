import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { revokeDelegationHandler } from "../../../../../../modules/identity/services/revokeDelegationHandler.ts";
import { revokeDelegationHeadersSchema } from "../../../../../../modules/identity/schemas/revokeDelegationHeadersSchema.ts";
import { revokeDelegationPathSchema } from "../../../../../../modules/identity/schemas/revokeDelegationPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revokeDelegation",
    tags: ["delegations"],
    summary: "Stop a service from acting for you",
    description:
      "Deletes the delegation and its SpiceDB relationships before it answers, so the `jwt-bearer` grant refuses the service at once. A JWT it got before stays valid until its `exp`, at most 60 seconds. Another user's delegation is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatchWhenSent" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-ends-access": true,
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.delegation.revoked"],
  },
});

/** `DELETE /auth/delegations/{id}`: Stop a service from acting for you. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "revokeDelegation",
      security: [["sessionCookie"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, revokeDelegationPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, revokeDelegationHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await revokeDelegationHandler(context.value, { path: path.value, headers: headers.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
