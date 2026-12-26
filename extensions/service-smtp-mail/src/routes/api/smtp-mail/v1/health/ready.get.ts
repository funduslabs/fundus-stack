import { describeOperation, handleReadiness } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { useServerApplication } from "../../../../../clients/useServerApplication.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getReadiness",
    tags: ["system"],
    summary: "Readiness of the service",
    description:
      "Readiness for probes: `200` with the resource `health-checks` `ready` and the status `pass` once the service has read its configuration and listens. It checks no dependency: a mail server that is down does not take the service out of its load balancer, because the service answers every mail with `503` then and `GET /status` says so. Called directly at the service address, without a credential.",
    servers: [
      {
        url: "http://{serviceHost}",
        description: "The internal service address, where probes call it.",
        variables: { serviceHost: { default: "service-smtp-mail:3000" } },
      },
    ],
    responses: {
      "200": {
        description: "The service is ready.",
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
                    id: { type: "string", const: "ready" },
                    attributes: {
                      type: "object",
                      required: ["status", "checks"],
                      properties: {
                        status: { type: "string", const: "pass" },
                        checks: { type: "object", description: "Empty: no dependency is checked." },
                      },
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

/** `GET /api/smtp-mail/v1/health/ready`: Readiness of the service. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getReadiness" })],
  handler: () => handleReadiness(useServerApplication()),
});
