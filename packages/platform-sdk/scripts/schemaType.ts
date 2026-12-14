/**
 * @file The TypeScript type of an OpenAPI 3.1 schema. A keyword this file does
 * not know how to type fails the generation instead of being typed wrong.
 */
import type { Documented, Schema } from "./openApiDocument.ts";
import {
  commentOf,
  intersectionOf,
  literalOf,
  objectOf,
  propertyName,
  referenceOf,
  unionOf,
} from "./typeSyntax.ts";

const UNSUPPORTED = ["$defs", "nullable", "not", "patternProperties", "prefixItems"];
const PRIMITIVES: Record<string, string> = {
  string: "string",
  number: "number",
  integer: "number",
  boolean: "boolean",
  null: "null",
};

export interface SchemaContext {
  /** The component schemas, to resolve `allOf` references. */
  readonly schemas: Record<string, Schema>;
  /** A request may leave out a property with a default; a response never does. */
  readonly isRequest: boolean;
}

/** The comment of a schema, operation, parameter, header or response. */
export function documentationOf(source: Documented): string {
  const lines: string[] = [];
  if (source.title) lines.push(source.title);
  if (source.summary) lines.push(source.summary);
  if (source.format) lines.push(`Format: ${source.format}`);
  if (source.deprecated) lines.push("@deprecated");
  if (source.description) lines.push(`@description ${source.description}`);
  if (source.default !== undefined) lines.push(`@default ${textOf(source.default)}`);
  if (source.example !== undefined) lines.push(`@example ${textOf(source.example)}`);
  if (Array.isArray(source.examples)) {
    lines.push(...source.examples.map((example) => `@example ${textOf(example)}`));
  }
  if ("const" in source) lines.push("@constant");
  if (source.enum) lines.push(`@enum {${[source.type ?? "unknown"].flat().join("|")}}`);
  return commentOf(lines);
}

function textOf(value: unknown): string {
  return typeof value === "object" ? JSON.stringify(value, null, 2) : String(value);
}

export function typeOfSchema(schema: Schema, context: SchemaContext): string {
  const unsupported = UNSUPPORTED.find((keyword) => keyword in schema);
  if (unsupported) throw new Error(`Unsupported schema keyword: ${unsupported}`);
  if (schema.$ref) return referenceOf(schema.$ref);
  if (schema.const !== undefined && schema.const !== null) return literalOf(schema.const);
  if (schema.enum && !schema.properties && !("additionalProperties" in schema)) return enumOf(schema);
  return composedOf(schema, context);
}

function enumOf(schema: Schema): string {
  const literals = (schema.enum ?? []).map(literalOf);
  if (Array.isArray(schema.type) && schema.type.includes("null")) literals.push("null");
  return unionOf(literals);
}

/** The schema's own type combined with its `allOf`, `anyOf` and `oneOf`. */
function composedOf(schema: Schema, context: SchemaContext): string {
  const core = coreOf(schema, context);
  const all = (schema.allOf ?? []).map((part) => partOf(part, schema.required ?? [], context));
  let type = core || all.length ? intersectionOf([...(core ? [core] : []), ...all]) : undefined;
  const any = (schema.anyOf ?? []).map((part) => typeOfSchema(part, context));
  if (any.length) type = unionOf([...(type ? [type] : []), ...any]);
  const one = (schema.oneOf ?? []).map((part) => typeOfSchema(part, context));
  if (one.length) {
    const parts = type ? [type] : [];
    const isPrimitive = one.every((part) => part in PRIMITIVES);
    type = isPrimitive ? unionOf([...parts, ...one]) : intersectionOf([...parts, unionOf(one)]);
  }
  return type ?? ("type" in schema ? "Record<string, unknown>" : "unknown");
}

/** One member of an `allOf`; what the whole requires, the member requires. */
function partOf(part: Schema, required: readonly string[], context: SchemaContext): string {
  if (!part.$ref) {
    return typeOfSchema({ ...part, required: [...required, ...(part.required ?? [])] }, context);
  }
  const target = context.schemas[part.$ref.split("/").at(-1) ?? ""];
  if (required.some((name) => target?.properties?.[name])) {
    throw new Error(`Unsupported: allOf requires properties of ${part.$ref}`);
  }
  return referenceOf(part.$ref);
}

/** The type of `type`, or of `properties` without one. */
function coreOf(schema: Schema, context: SchemaContext): string | undefined {
  const { type } = schema;
  if (typeof type === "string" && type in PRIMITIVES) return PRIMITIVES[type];
  if (type === "array") {
    const item = schema.items ? typeOfSchema(schema.items, context) : "unknown";
    return `(${item})[]`;
  }
  if (Array.isArray(type)) {
    return unionOf(
      type.map((one) => (one === "null" ? "null" : typeOfSchema({ ...schema, type: one }, context))),
    );
  }
  return membersOf(schema, context);
}

function membersOf(schema: Schema, context: SchemaContext): string | undefined {
  const properties = Object.entries(schema.properties ?? {}).map(([name, property]) =>
    memberOf(name, property, { schema, context }),
  );
  const extra = schema.additionalProperties;
  const object = properties.length ? [objectOf(properties)] : [];
  if (!extra) return object[0];
  const isOpen = extra === true || Object.keys(extra).length === 0;
  const value = isOpen ? "unknown" : typeOfSchema(extra, context);
  return intersectionOf([...object, objectOf([`[key: string]: ${value};`])]);
}

function memberOf(
  name: string,
  property: Schema,
  owner: { readonly schema: Schema; readonly context: SchemaContext },
): string {
  const hasDefault = !owner.context.isRequest && property.default !== undefined;
  const isRequired = owner.schema.required?.includes(name) || hasDefault;
  const modifier = property.readOnly ? "readonly " : "";
  const type = typeOfSchema(property, owner.context);
  return `${documentationOf(property)}${modifier}${propertyName(name)}${isRequired ? "" : "?"}: ${type};`;
}
