/** A documented JSON:API error. */
const ERROR = {
  description: "Error",
  content: { "application/vnd.api+json": { schema: { type: "object" } } },
};

/** A documented JSON:API document. */
const DOCUMENT = { content: { "application/vnd.api+json": { schema: { type: "object" } } } };

/** The security requirement of an operation for a principal: the product JWT. */
const PRODUCT_JWT = [{ productJwt: [] }];

/** The path parameter `id`. */
const ID_PARAMETER = { name: "id", in: "path", required: true, schema: { type: "string" } };

/** A health response. */
const HEALTH = {
  description: "Health",
  content: {
    "application/health+json": {
      schema: { type: "object", required: ["status"], properties: { status: { type: "string" } } },
    },
  },
};

/**
 * The OpenAPI document the sample product serves at `/_openapi.json`, as
 * Nitro serves a code-first service's (ADR G-0013 §1): every operation with
 * `operationId`, tag, security and, when it changes state,
 * `x-fundus-events`.
 */
export const sampleOpenApiDocument = {
  openapi: "3.1.0",
  info: { title: "Notes", version: "1.0.0" },
  components: {
    securitySchemes: { productJwt: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
  },
  paths: {
    "/health/live": {
      get: { operationId: "getLiveness", tags: ["system"], security: [], responses: { "200": HEALTH } },
    },
    "/health/ready": {
      get: {
        operationId: "getReadiness",
        tags: ["system"],
        security: [],
        responses: { "200": HEALTH, "503": HEALTH },
      },
    },
    "/version": {
      get: {
        operationId: "getVersion",
        tags: ["system"],
        security: [],
        responses: {
          "200": {
            description: "Build",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "version"],
                  properties: { name: { type: "string" }, version: { type: "string" } },
                },
              },
            },
          },
        },
      },
    },
    "/me": {
      get: {
        operationId: "getMe",
        tags: ["principals"],
        security: PRODUCT_JWT,
        responses: { "200": { description: "The caller", ...DOCUMENT }, "401": ERROR },
      },
    },
    "/notebooks": {
      get: {
        operationId: "listNotebooks",
        tags: ["notebooks"],
        security: PRODUCT_JWT,
        responses: { "200": { description: "Notebooks", ...DOCUMENT }, "401": ERROR },
      },
      post: {
        operationId: "createNotebook",
        tags: ["notebooks"],
        security: PRODUCT_JWT,
        "x-fundus-events": ["notes.notebook_created"],
        responses: { "201": { description: "Created", ...DOCUMENT }, "401": ERROR },
      },
    },
    "/notebooks/{id}": {
      get: {
        operationId: "getNotebook",
        tags: ["notebooks"],
        security: PRODUCT_JWT,
        parameters: [ID_PARAMETER],
        responses: { "200": { description: "The notebook", ...DOCUMENT }, "401": ERROR, "404": ERROR },
      },
      delete: {
        operationId: "deleteNotebook",
        tags: ["notebooks"],
        security: PRODUCT_JWT,
        parameters: [ID_PARAMETER],
        "x-fundus-events": ["notes.notebook_deleted"],
        responses: { "204": { description: "Deleted" }, "401": ERROR, "404": ERROR },
      },
    },
    "/license": {
      get: {
        operationId: "getLicense",
        tags: ["licenses"],
        security: PRODUCT_JWT,
        responses: { "200": { description: "Licenses", ...DOCUMENT }, "401": ERROR },
      },
    },
    "/admin/stats": {
      get: {
        operationId: "getStats",
        tags: ["admin"],
        security: PRODUCT_JWT,
        responses: { "200": { description: "Stats", ...DOCUMENT }, "401": ERROR },
      },
    },
    "/webhooks/platform": {
      post: {
        operationId: "receivePlatformEvent",
        tags: ["webhooks"],
        security: [],
        "x-fundus-events": [],
        responses: { "204": { description: "Received" }, "401": ERROR },
      },
    },
  },
};
