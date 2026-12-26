import { describeOperation, handleReadiness } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { useServerApplication } from "../../../../../clients/useServerApplication.ts";

/** The outcome of every readiness check, by its name (`postgres:connection`). */
const CHECKS_SCHEMA = {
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
} as const;

defineRouteMeta({
  openAPI: {
    operationId: "getReadiness",
    tags: ["system"],
    summary: "Readiness of the service",
    description:
      "Readiness for probes: runs every readiness check (PostgreSQL, SpiceDB, Valkey and the start steps). When all pass, `200` with the resource `health-checks` `ready`, the status `pass` and each check under `checks`. Otherwise `503` with one error `unavailable` per failing check, its name in `meta.check` and its output in `detail`, and every check under the document's `meta.checks`. Served on every host, including the internal service address, before tenant resolution and authentication; through `service-gateway` it counts against the rate limit of the client address (`429`).",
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
                      properties: { status: { type: "string", const: "pass" }, checks: CHECKS_SCHEMA },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "503": {
        description: "At least one readiness check fails (`code`: `unavailable`).",
        headers: { "Cache-Control": { $ref: "#/components/headers/NoStore" } },
        content: {
          "application/vnd.api+json": {
            schema: {
              type: "object",
              required: ["errors", "meta"],
              properties: {
                errors: {
                  type: "array",
                  items: {
                    allOf: [
                      { $ref: "#/components/schemas/Error" },
                      {
                        type: "object",
                        required: ["meta"],
                        properties: {
                          meta: {
                            type: "object",
                            required: ["check"],
                            properties: {
                              check: { type: "string", description: "Name of the failing check." },
                            },
                          },
                        },
                      },
                    ],
                  },
                },
                meta: { type: "object", required: ["checks"], properties: { checks: CHECKS_SCHEMA } },
              },
            },
          },
        },
      },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-permission": "public",
  },
});

/** `GET /api/platform/v1/health/ready`: Readiness of the service. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getReadiness" })],
  handler: () => handleReadiness(useServerApplication()),
});
