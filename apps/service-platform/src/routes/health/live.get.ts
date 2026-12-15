import { describeOperation, handleLiveness } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";

defineRouteMeta({
  openAPI: {
    operationId: "getLiveness",
    tags: ["system"],
    summary: "Liveness of the process",
    description:
      "Health check (draft-inadarei-api-health-check) for liveness probes: `pass` while the process runs and answers requests. It checks no dependency, so a slow database never restarts the container. Served at the host root on every host, including the internal service address, before tenant resolution and authentication, and not counted against rate limits.",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{operatorHost}",
        description: "Operator address and the internal service address, where probes call it.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    responses: {
      "200": {
        description: "The process is live.",
        headers: { "Cache-Control": { $ref: "#/components/headers/NoStore" } },
        content: {
          "application/health+json": {
            schema: {
              type: "object",
              required: ["status"],
              properties: { status: { type: "string", const: "pass" } },
            },
          },
        },
      },
    },
    security: [],
    "x-fundus-permission": "public",
  },
});

/** `GET /health/live`: Liveness of the process. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getLiveness" })],
  handler: () => handleLiveness(),
});
