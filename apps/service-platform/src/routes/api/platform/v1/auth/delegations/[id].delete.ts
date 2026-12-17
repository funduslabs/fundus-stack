import { readValidatedPath, readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  revokeDelegationHandler,
  revokeDelegationPathSchema,
} from "../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revokeDelegation",
    tags: ["delegations"],
    summary: "Stop a service from acting for you",
    description:
      "Deletes the delegation and its SpiceDB relationships before it answers, so the `jwt-bearer` grant refuses the service at once. A JWT it got before stays valid until its `exp`, at most 60 seconds. Another user's delegation is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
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
      servers: ["tenantHost"],
      security: [["sessionCookie"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, revokeDelegationPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return revokeDelegationHandler(readRequestContext(event), { path });
  },
});
