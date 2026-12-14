/**
 * @file The parts of an OpenAPI 3.1 document that the type generator reads.
 */

export interface Documented {
  readonly title?: string;
  readonly summary?: string;
  readonly format?: string;
  readonly deprecated?: boolean;
  readonly description?: string;
  readonly default?: unknown;
  readonly example?: unknown;
  readonly examples?: unknown;
  readonly const?: unknown;
  readonly enum?: readonly unknown[];
  readonly type?: string | readonly string[];
}

export interface Schema extends Documented {
  readonly $ref?: string;
  readonly properties?: Record<string, Schema>;
  readonly required?: readonly string[];
  readonly additionalProperties?: boolean | Schema;
  readonly items?: Schema;
  readonly allOf?: readonly Schema[];
  readonly anyOf?: readonly Schema[];
  readonly oneOf?: readonly Schema[];
  readonly readOnly?: boolean;
  readonly discriminator?: { readonly propertyName: string; readonly mapping?: Record<string, string> };
}

interface MediaType {
  readonly schema?: Schema;
}

export interface Header extends Documented {
  readonly $ref?: string;
  readonly required?: boolean;
  readonly schema?: Schema;
}

export interface Parameter extends Documented {
  readonly $ref?: string;
  readonly name: string;
  readonly in: string;
  readonly required?: boolean;
  readonly schema?: Schema;
}

export interface RequestBody extends Documented {
  readonly $ref?: string;
  readonly required?: boolean;
  readonly content?: Record<string, MediaType>;
}

export interface Response extends Documented {
  readonly $ref?: string;
  readonly headers?: Record<string, Header>;
  readonly content?: Record<string, MediaType>;
}

export interface Operation extends Documented {
  readonly operationId: string;
  readonly parameters?: readonly Parameter[];
  readonly requestBody?: RequestBody;
  readonly responses?: Record<string, Response>;
}

export const METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"] as const;

export type PathItem = { readonly parameters?: readonly Parameter[] } & {
  readonly [method in (typeof METHODS)[number]]?: Operation;
};

interface Components {
  readonly schemas?: Record<string, Schema>;
  readonly responses?: Record<string, Response>;
  readonly parameters?: Record<string, Parameter>;
  readonly requestBodies?: Record<string, RequestBody>;
  readonly headers?: Record<string, Header>;
}

export interface OpenApiDocument {
  readonly paths: Record<string, PathItem>;
  readonly components: Components;
}
