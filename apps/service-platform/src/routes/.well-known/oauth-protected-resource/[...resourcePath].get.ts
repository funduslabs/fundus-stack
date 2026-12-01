import { readValidatedPath } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../http/readRequestContext.ts";
import {
  getProtectedResourceMetadataHandler,
  getProtectedResourceMetadataPathSchema,
  protectedResourceMetadataSchema,
} from "../../../modules/oauth/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getProtectedResourceMetadata",
    tags: ["oauth"],
    summary: "Protected Resource Metadata (RFC 9728)",
    description:
      'Served for every product path that a product manifest declares as an\nOAuth resource, for example\n`/.well-known/oauth-protected-resource/api/mcp-gateway/mcp/sales` for\n`https://<tenant-host>/api/mcp-gateway/mcp/sales`. `{resourcePath}`\nis the path of the resource without the leading slash and may\ncontain slashes; a path that no manifest declares is a 404.\n\nA 401 from such a path carries\n`WWW-Authenticate: Bearer resource_metadata="https://<tenant-host>/.well-known/oauth-protected-resource/<path>"`,\nset by the proxy, so clients find this document (MCP authorization).\nThe document is the same for every tenant except the host; it does\nnot reveal whether the organization holds a license for the product.\n',
    servers: [
      {
        url: "https://{tenantHost}",
        description:
          "Host root: discovery documents are not under `/api` (RFC 8414, RFC 9728, OpenID Connect Discovery).",
        variables: { tenantHost: { default: "acme.example.com" } },
      },
    ],
    parameters: [
      {
        name: "resourcePath",
        in: "path",
        required: true,
        schema: { type: "string" },
        examples: { mcp: { value: "api/mcp-gateway/mcp/sales" } },
      },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { "Cache-Control": { $ref: "#/components/headers/CachePublic" } },
        content: {
          "application/json": { schema: { $ref: "#/components/schemas/ProtectedResourceMetadata" } },
        },
      },
      "404": { description: "No manifest declares this path as an OAuth resource." },
    },
    security: [],
    "x-fundus-permission": "public",
  },
});

/** `GET /.well-known/oauth-protected-resource/{resourcePath}`: Protected Resource Metadata (RFC 9728). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getProtectedResourceMetadata",
      servers: ["tenantHost"],
      security: [],
    }),
    operationResponses({
      "200": {
        contentType: "application/json",
        schema: protectedResourceMetadataSchema,
        headers: ["Cache-Control"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getProtectedResourceMetadataPathSchema);
    return getProtectedResourceMetadataHandler(readRequestContext(event), { path });
  },
});
