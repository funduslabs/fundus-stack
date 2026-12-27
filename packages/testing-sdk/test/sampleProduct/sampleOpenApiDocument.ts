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

/** A health or version response: a JSON:API document with one resource. */
const HEALTH = {
  description: "Health",
  content: { "application/vnd.api+json": { schema: { type: "object", required: ["data"] } } },
};

/**
 * The OpenAPI document the sample product serves at `/_openapi.json`, as
 * Nitro serves a code-first service's: every operation with
 * `operationId`, tag, security and, when it changes state,
 * `x-fundus-events`.
 */
export const sampleOpenApiDocument: {
  openapi: string;
  info: {
    title: string;
    version: string;
  };
  components: {
    securitySchemes: {
      productJwt: {
        type: string;
        scheme: string;
        bearerFormat: string;
      };
    };
  };
  paths: {
    "/health/live": {
      get: {
        operationId: string;
        tags: string[];
        security: never[];
        responses: {
          "200": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                  required: string[];
                };
              };
            };
          };
        };
      };
    };
    "/health/ready": {
      get: {
        operationId: string;
        tags: string[];
        security: never[];
        responses: {
          "200": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                  required: string[];
                };
              };
            };
          };
          "503": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                  required: string[];
                };
              };
            };
          };
        };
      };
    };
    "/version": {
      get: {
        operationId: string;
        tags: string[];
        security: never[];
        responses: {
          "200": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                  required: string[];
                };
              };
            };
          };
        };
      };
    };
    "/me": {
      get: {
        operationId: string;
        tags: string[];
        security: {
          productJwt: never[];
        }[];
        responses: {
          "200": {
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
            description: string;
          };
          "401": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
        };
      };
    };
    "/notebooks": {
      get: {
        operationId: string;
        tags: string[];
        security: {
          productJwt: never[];
        }[];
        responses: {
          "200": {
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
            description: string;
          };
          "401": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
        };
      };
      post: {
        operationId: string;
        tags: string[];
        security: {
          productJwt: never[];
        }[];
        "x-fundus-events": string[];
        responses: {
          "201": {
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
            description: string;
          };
          "401": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
        };
      };
    };
    "/notebooks/{id}": {
      get: {
        operationId: string;
        tags: string[];
        security: {
          productJwt: never[];
        }[];
        parameters: {
          name: string;
          in: string;
          required: boolean;
          schema: {
            type: string;
          };
        }[];
        responses: {
          "200": {
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
            description: string;
          };
          "401": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
          "404": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
        };
      };
      delete: {
        operationId: string;
        tags: string[];
        security: {
          productJwt: never[];
        }[];
        parameters: {
          name: string;
          in: string;
          required: boolean;
          schema: {
            type: string;
          };
        }[];
        "x-fundus-events": string[];
        responses: {
          "204": {
            description: string;
          };
          "401": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
          "404": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
        };
      };
    };
    "/admin/stats": {
      get: {
        operationId: string;
        tags: string[];
        security: {
          productJwt: never[];
        }[];
        responses: {
          "200": {
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
            description: string;
          };
          "401": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
          "403": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
        };
      };
    };
    "/imports": {
      post: {
        operationId: string;
        tags: string[];
        security: {
          productJwt: never[];
        }[];
        "x-fundus-events": never[];
        responses: {
          "201": {
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
            description: string;
          };
          "401": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
          "403": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
          "503": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
        };
      };
    };
    "/webhooks/platform": {
      post: {
        operationId: string;
        tags: string[];
        security: never[];
        "x-fundus-events": never[];
        responses: {
          "204": {
            description: string;
          };
          "401": {
            description: string;
            content: {
              "application/vnd.api+json": {
                schema: {
                  type: string;
                };
              };
            };
          };
        };
      };
    };
  };
} = {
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
        responses: { "200": { ...HEALTH, description: "Build" } },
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
        "x-fundus-events": ["notes.notebook.created"],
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
        "x-fundus-events": ["notes.notebook.deleted"],
        responses: { "204": { description: "Deleted" }, "401": ERROR, "404": ERROR },
      },
    },
    "/admin/stats": {
      get: {
        operationId: "getStats",
        tags: ["admin"],
        security: PRODUCT_JWT,
        responses: { "200": { description: "Stats", ...DOCUMENT }, "401": ERROR, "403": ERROR },
      },
    },
    "/imports": {
      post: {
        operationId: "createImport",
        tags: ["imports"],
        security: PRODUCT_JWT,
        "x-fundus-events": [],
        responses: {
          "201": { description: "Imported", ...DOCUMENT },
          "401": ERROR,
          "403": ERROR,
          "503": ERROR,
        },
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
