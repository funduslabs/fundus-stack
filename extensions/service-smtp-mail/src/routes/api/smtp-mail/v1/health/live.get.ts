import { describeOperation, handleLiveness } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";

defineRouteMeta({
  openAPI: {
    operationId: "getLiveness",
    tags: ["system"],
    summary: "Liveness of the process",
    description:
      "Liveness for probes: the resource `health-checks` `live` with the status `pass` while the process runs and answers requests. It checks no dependency, so a slow database never restarts the container. Called directly at the service address, without a credential.",
    servers: [
      {
        url: "http://{serviceHost}",
        description: "The internal service address, where probes call it.",
        variables: { serviceHost: { default: "service-smtp-mail:3000" } },
      },
    ],
    responses: {
      "200": {
        description: "The process is live.",
        headers: {
          "Cache-Control": { $ref: "#/components/headers/NoStore" },
          ETag: { $ref: "#/components/headers/ETag" },
        },
        content: {
          "application/vnd.api+json": {
            schema: {
              type: "object",
              required: ["data"],
              properties: {
                data: {
                  type: "object",
                  required: ["type", "id", "attributes"],
                  properties: {
                    type: { type: "string", const: "health-checks" },
                    id: { type: "string", const: "live" },
                    attributes: {
                      type: "object",
                      required: ["status"],
                      properties: { status: { type: "string", const: "pass" } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    security: [],
    "x-fundus-permission": "public",
    "x-fundus-events": [],
  },
});

/** `GET /api/smtp-mail/v1/health/live`: Liveness of the process. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getLiveness" })],
  handler: () => handleLiveness(),
});
