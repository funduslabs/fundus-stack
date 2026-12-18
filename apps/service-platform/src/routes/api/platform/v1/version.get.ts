import { describeOperation, handleVersion } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { readApplicationContext } from "../../../../services/readApplicationContext.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getVersion",
    tags: ["system"],
    summary: "Name and version of the running build",
    description:
      "The resource `versions` named by the running build: its name, its version and the major versions of the API it serves. Served on every host, including the internal service address, before tenant resolution and authentication, and not counted against rate limits.",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{operatorHost}",
        description: "Operator address and the internal service address.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    responses: {
      "200": {
        description: "OK",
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
                    type: { type: "string", const: "versions" },
                    id: {
                      type: "string",
                      description: "The name of the build.",
                      examples: ["service-platform"],
                    },
                    attributes: {
                      type: "object",
                      required: ["name", "version", "apiVersions"],
                      properties: {
                        name: { type: "string", examples: ["service-platform"] },
                        version: { type: "string", examples: ["1.4.0"] },
                        apiVersions: { type: "array", items: { type: "string" }, examples: [["v1"]] },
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

/** `GET /api/platform/v1/version`: Name and version of the running build. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getVersion" })],
  handler: (event) => handleVersion(readApplicationContext(event)),
});
