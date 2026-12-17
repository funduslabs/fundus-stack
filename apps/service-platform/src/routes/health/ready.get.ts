import { describeOperation, handleReadiness } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { readApplicationContext } from "../../services/readApplicationContext.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getReadiness",
    tags: ["system"],
    summary: "Readiness of the service",
    description:
      "Health check (draft-inadarei-api-health-check) for readiness probes: runs every readiness check (PostgreSQL, SpiceDB, Valkey and the start steps) and reports each under `checks`. `pass` with 200 when all pass, `fail` with 503 and the failing checks' `output` otherwise. Served at the host root on every host, including the internal service address, before tenant resolution and authentication, and not counted against rate limits.",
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
        description: "Every readiness check passes.",
        headers: { "Cache-Control": { $ref: "#/components/headers/NoStore" } },
        content: {
          "application/health+json": {
            schema: {
              type: "object",
              required: ["status", "checks"],
              properties: {
                status: { type: "string", const: "pass" },
                checks: {
                  type: "object",
                  description: "One entry per readiness check, by its name (`postgres:connection`).",
                  additionalProperties: {
                    type: "array",
                    items: {
                      type: "object",
                      required: ["status"],
                      properties: {
                        status: { type: "string", enum: ["pass", "fail"] },
                        output: { type: "string", description: "Why the check failed." },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "503": {
        description: "At least one readiness check fails.",
        headers: { "Cache-Control": { $ref: "#/components/headers/NoStore" } },
        content: {
          "application/health+json": {
            schema: {
              type: "object",
              required: ["status", "checks"],
              properties: {
                status: { type: "string", const: "fail" },
                checks: {
                  type: "object",
                  additionalProperties: {
                    type: "array",
                    items: {
                      type: "object",
                      required: ["status"],
                      properties: {
                        status: { type: "string", enum: ["pass", "fail"] },
                        output: { type: "string" },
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
  },
});

/** `GET /health/ready`: Readiness of the service. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getReadiness" })],
  handler: (event) => handleReadiness(readApplicationContext(event)),
});
