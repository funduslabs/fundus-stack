import { readValidatedPath, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../services/operationResponses.ts";
import { readRequestContext } from "../../../services/readRequestContext.ts";
import { getProtectedResourceMetadataHandler } from "../../../modules/identity/services/getProtectedResourceMetadataHandler.ts";
import { getProtectedResourceMetadataPathSchema } from "../../../modules/identity/schemas/getProtectedResourceMetadataPathSchema.ts";
import { protectedResourceMetadataSchema } from "../../../modules/identity/schemas/protectedResourceMetadataSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getProtectedResourceMetadata",
    tags: ["oauth"],
    summary: "Protected Resource Metadata (RFC 9728)",
    description:
      'Served for every product path that a product manifest declares as an\nOAuth resource. A declared path may hold `{parameter}` segments, each\nstanding for one segment of unreserved characters without a leading\ndot: the MCP gateway declares `/mcp/{virtualServer}`, so\n`/.well-known/oauth-protected-resource/api/mcp-gateway/mcp/sales` is\nthe document of `https://<tenant-host>/api/mcp-gateway/mcp/sales`, and\n`resource` is exactly that URL (RFC 9728 §3.3). `{resourcePath}` is\nthe path of the resource without the leading slash and may contain\nslashes; a path that no manifest declares is a 404.\n\nAn access token issued for such a resource is bound to the product,\nnot to the one path; which paths, e.g. which virtual\nservers, its user may reach is the product\'s decision.\n\nA 401 from such a path carries\n`WWW-Authenticate: Bearer resource_metadata="https://<tenant-host>/.well-known/oauth-protected-resource/<path>"`,\nset by the proxy on the resource itself (not on paths below it), so\nclients find this document (MCP authorization).\nThe document is the same for every tenant except the host; it does\nnot reveal whether the product is enabled for the organization.\n',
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
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
    "x-fundus-protocol": "https://www.rfc-editor.org/rfc/rfc9728",
  },
});

/** `GET /.well-known/oauth-protected-resource/{resourcePath}`: Protected Resource Metadata (RFC 9728). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getProtectedResourceMetadata",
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
    if (!path.isOk) throw toHttpError(path.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getProtectedResourceMetadataHandler(context.value, { path: path.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
