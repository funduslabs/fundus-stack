/**
 * @file The contract generator of a service (ADR G-0013 §1): turns the
 * service's OpenAPI document into zod schemas in `schemas/`, inferred types
 * in `interfaces/` and the route table `operations.ts`. It covers exactly
 * the OpenAPI 3.1 and JSON Schema subset the documents use and stops with
 * an error on anything else, so a new construct in a document is never
 * silently ignored.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parse } from "yaml";
import type { GenerateContractInput } from "./interfaces/GenerateContractInput.ts";

/** A JSON Schema or OpenAPI object as parsed from YAML. */
type JsonObject = Record<string, unknown>;

/** Where a parameter is sent, as far as the generator supports it. */
type ParameterLocation = "path" | "query" | "header";

/** State shared by the functions that turn one schema into a zod expression. */
interface EmitContext {
  /** The whole OpenAPI document, for resolving references. */
  readonly document: JsonObject;
  /** JSON pointer of the schema being emitted, used in error messages. */
  readonly pointer: string;
  /** Names of the generated schema constants the expression refers to. */
  readonly imports: Set<string>;
}

/** One file to write below `src/generated/`. */
interface GeneratedFile {
  /** Path relative to `src/generated/`. */
  readonly path: string;
  /** File content before formatting. */
  readonly content: string;
}

/** A generated zod schema: its constant name, the file content and the matching interface file. */
interface NamedSchema {
  /** Name of the exported zod constant, e.g. `usersDocumentSchema`. */
  readonly schemaName: string;
  /** Name of the exported type, e.g. `UsersDocument`. */
  readonly typeName: string;
  /** JSDoc text of both exports. */
  readonly documentation: string;
  /** The zod expression. */
  readonly expression: string;
  /** Schema constants the expression refers to. */
  readonly imports: Set<string>;
}

/** An operation found in `paths`, with what it inherits from its path item. */
interface OperationSource {
  /** Path template, e.g. `/organization/users/{id}`. */
  readonly path: string;
  /** Lower-case HTTP method as used as key in the path item. */
  readonly method: string;
  /** The operation object. */
  readonly operation: JsonObject;
  /** Server URLs of the path item, or of the document when the path item has none. */
  readonly servers: readonly string[];
}

/** Everything generated for one operation. */
interface OperationOutput {
  /** Schemas that got their own file (parameter sets, inline bodies and responses). */
  readonly schemas: readonly NamedSchema[];
  /** The object literal of the route table entry, with its JSDoc. */
  readonly entry: string;
  /** Schema constants the entry refers to. */
  readonly imports: Set<string>;
}

/** Input of {@link emitResponse}. */
interface ResponseInput {
  /** The operation the response belongs to. */
  readonly operationId: string;
  /** Status code or range as written in the document. */
  readonly status: string;
  /** The response object or a reference to one. */
  readonly response: JsonObject;
  /** JSON pointer of the response, used in error messages. */
  readonly pointer: string;
}

/** Input of {@link emitObjectProperty}. */
interface PropertyInput {
  /** Property name. */
  readonly name: string;
  /** Property schema. */
  readonly schema: JsonObject;
  /** Whether the property is listed in `required`. */
  readonly requirement: "required" | "optional";
}

/** Input of {@link schemaFile}. */
interface SchemaFileInput {
  /** The schema to write. */
  readonly schema: NamedSchema;
  /** Header line naming the source of the file. */
  readonly header: string;
}

/** HTTP methods an operation may use, as keys of a path item. */
const httpMethods = ["get", "put", "post", "patch", "delete", "head", "options"];

/** Keywords that only describe a schema and never change validation. */
const annotationKeywords = [
  "description",
  "examples",
  "readOnly",
  "writeOnly",
  "default",
  "title",
  "deprecated",
];

/** Validation keywords supported per JSON Schema `type`. */
const keywordsByType: Record<string, readonly string[]> = {
  string: ["format", "pattern", "minLength", "maxLength"],
  integer: ["minimum", "maximum"],
  number: ["minimum", "maximum"],
  boolean: [],
  null: [],
  array: ["items", "minItems", "maxItems"],
  object: ["properties", "required", "additionalProperties", "minProperties", "maxProperties"],
};

/** zod expressions for the supported string formats. */
const stringFormats: Record<string, string> = {
  email: "z.email()",
  uri: "z.url()",
  "date-time": "z.iso.datetime({ offset: true })",
};

/** Names of the interfaces of the route table; component schemas must not use them. */
const reservedTypeNames = [
  "HttpMethod",
  "OperationDefinition",
  "OperationId",
  "RequestBodyDefinition",
  "ResponseDefinition",
];

/**
 * Stops the generator with a message that names the unsupported construct
 * and where it is in the document.
 */
function fail(pointer: string, message: string): never {
  throw new Error(`generateContract: ${message} at ${pointer}`);
}

/** Tells whether a parsed YAML value is a plain object. */
function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Returns a member that must be an object, or fails. */
function objectAt(parent: JsonObject, key: string, pointer: string): JsonObject {
  const value = parent[key];
  if (!isObject(value)) {
    fail(`${pointer}/${key}`, "expected an object");
  }
  return value;
}

/** Returns a member that must be a string, or fails. */
function stringAt(parent: JsonObject, key: string, pointer: string): string {
  const value = parent[key];
  if (typeof value !== "string") {
    fail(`${pointer}/${key}`, "expected a string");
  }
  return value;
}

/** Returns a member that must be an array of strings, or an empty array when it is absent. */
function stringsAt(parent: JsonObject, key: string, pointer: string): string[] {
  const value = parent[key];
  if (value === undefined) {
    return [];
  }
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    fail(`${pointer}/${key}`, "expected an array of strings");
  }
  return value as string[];
}

/** Fails when an object has a key outside the allowed ones. */
function assertKeys(value: JsonObject, allowed: readonly string[], pointer: string): void {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) {
      fail(`${pointer}/${key}`, `unsupported member "${key}"`);
    }
  }
}

/** Escapes one segment of a JSON pointer (RFC 6901). */
function pointerSegment(segment: string): string {
  return segment.replaceAll("~", "~0").replaceAll("/", "~1");
}

/** Resolves a local JSON pointer (`#/components/...`) in the document. */
function resolvePointer(document: JsonObject, reference: string): JsonObject {
  if (!reference.startsWith("#/")) {
    fail(reference, "only local references (#/...) are supported");
  }
  let current: unknown = document;
  for (const rawSegment of reference.slice(2).split("/")) {
    const segment = rawSegment.replaceAll("~1", "/").replaceAll("~0", "~");
    if (!isObject(current) || !(segment in current)) {
      fail(reference, "reference does not resolve");
    }
    current = current[segment];
  }
  if (!isObject(current)) {
    fail(reference, "reference does not point to an object");
  }
  return current;
}

/** Follows a `$ref` to a component of the given section, or returns the object itself. */
function resolveComponent(document: JsonObject, value: JsonObject, section: string): JsonObject {
  const reference = value.$ref;
  if (reference === undefined) {
    return value;
  }
  if (typeof reference !== "string" || !reference.startsWith(`#/components/${section}/`)) {
    fail(String(reference), `expected a reference to #/components/${section}`);
  }
  return resolvePointer(document, reference);
}

/** Turns a PascalCase or camelCase name into camelCase. */
function toCamelCase(name: string): string {
  return name.charAt(0).toLowerCase() + name.slice(1);
}

/** Turns a camelCase or PascalCase name into PascalCase. */
function toPascalCase(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** Name of the zod constant of a component schema, e.g. `Id` → `idSchema`. */
function componentSchemaName(componentName: string): string {
  return `${toCamelCase(componentName)}Schema`;
}

/** Writes a value as a TypeScript literal. */
function literal(value: unknown): string {
  return JSON.stringify(value);
}

/** Writes an object key, quoted only when it is not a plain identifier. */
function propertyKey(name: string): string {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name) ? name : literal(name);
}

/** Writes a JSDoc block from paragraphs, skipping empty ones. */
function jsDoc(paragraphs: readonly (string | undefined)[]): string {
  const text = paragraphs
    .filter((paragraph): paragraph is string => paragraph !== undefined && paragraph.trim() !== "")
    .map((paragraph) => paragraph.trim().replaceAll("*/", "*\\/"))
    .join("\n\n");
  if (text === "") {
    return "";
  }
  const lines = text.split("\n").map((line) => (line === "" ? " *" : ` * ${line}`));
  return `/**\n${lines.join("\n")}\n */\n`;
}

/** Describes the annotations of a schema (description, read-only, default, examples) for JSDoc. */
function schemaAnnotations(schema: JsonObject): string[] {
  const notes: string[] = [];
  if (typeof schema.description === "string") {
    notes.push(schema.description);
  }
  if (schema.readOnly === true) {
    notes.push("Read-only: set by the server, ignored in requests.");
  }
  if (schema.writeOnly === true) {
    notes.push("Write-only: accepted in requests, never returned.");
  }
  if (schema.default !== undefined) {
    notes.push(`@default ${literal(schema.default)}`);
  }
  if (Array.isArray(schema.examples)) {
    notes.push(`@example ${schema.examples.map((example) => literal(example)).join(", ")}`);
  }
  return notes;
}

/** Tells whether a schema is only a `$ref`, apart from annotations. */
function isPureReference(schema: JsonObject): boolean {
  return (
    typeof schema.$ref === "string" &&
    Object.keys(schema).every((key) => key === "$ref" || annotationKeywords.includes(key))
  );
}

/** Returns a context for a nested schema, sharing the imports; `segments` are unescaped pointer segments. */
function nested(context: EmitContext, ...segments: readonly string[]): EmitContext {
  return { ...context, pointer: [context.pointer, ...segments.map(pointerSegment)].join("/") };
}

/** Fails when a schema uses a keyword outside the annotations and the allowed ones. */
function assertKeywords(context: EmitContext, schema: JsonObject, allowed: readonly string[]): void {
  assertKeys(schema, [...annotationKeywords, ...allowed], context.pointer);
}

/** Emits the zod expression of a body schema (request or response). */
function emitSchema(context: EmitContext, schema: JsonObject): string {
  if ("$ref" in schema) {
    assertKeywords(context, schema, ["$ref"]);
    return emitReference(context, stringAt(schema, "$ref", context.pointer));
  }
  if ("oneOf" in schema) {
    return emitOneOf(context, schema);
  }
  if ("allOf" in schema) {
    assertKeywords(context, schema, ["allOf"]);
    return emitAllOf(context, schema);
  }
  if ("const" in schema) {
    assertKeywords(context, schema, ["const", "type"]);
    return emitLiteral(context, schema.const);
  }
  if ("enum" in schema) {
    assertKeywords(context, schema, ["enum", "type"]);
    return emitEnum(context, schema.enum);
  }
  if ("type" in schema) {
    return emitTyped(context, schema);
  }
  assertKeywords(context, schema, []);
  return "z.unknown()";
}

/**
 * Emits a `$ref`: a component schema becomes its generated constant, a
 * pointer into a component (`#/components/schemas/X/properties/y`) is
 * emitted inline.
 */
function emitReference(context: EmitContext, reference: string): string {
  const component = /^#\/components\/schemas\/([A-Za-z0-9]+)$/.exec(reference);
  if (component?.[1] !== undefined) {
    const schemaName = componentSchemaName(component[1]);
    context.imports.add(schemaName);
    return schemaName;
  }
  if (!reference.startsWith("#/components/schemas/")) {
    fail(context.pointer, `unsupported schema reference ${reference}`);
  }
  const target = resolvePointer(context.document, reference);
  return emitSchema({ ...context, pointer: reference }, target);
}

/**
 * Emits `oneOf`: a discriminated union when the document names a
 * discriminator, `.nullable()` for "schema or null", a union otherwise.
 */
function emitOneOf(context: EmitContext, schema: JsonObject): string {
  assertKeywords(context, schema, ["oneOf", "discriminator"]);
  const members = schemaList(context, schema.oneOf);
  if ("discriminator" in schema) {
    return emitDiscriminatedUnion(context, { ...schema, oneOf: members });
  }
  const nonNull = members.filter((member) => !isNullSchema(member));
  const expressions = nonNull.map((member, index) =>
    emitSchema(nested(context, "oneOf", String(index)), member),
  );
  const union = expressions.length === 1 ? (expressions[0] ?? "") : `z.union([${expressions.join(", ")}])`;
  return nonNull.length < members.length ? `${union}.nullable()` : union;
}

/** Tells whether a schema is exactly `{ type: "null" }`. */
function isNullSchema(schema: JsonObject): boolean {
  return Object.keys(schema).length === 1 && schema.type === "null";
}

/** Returns a member that must be a non-empty list of schemas, or fails. */
function schemaList(context: EmitContext, value: unknown): JsonObject[] {
  if (!Array.isArray(value) || value.length === 0 || !value.every(isObject)) {
    fail(context.pointer, "expected a non-empty list of schemas");
  }
  return value;
}

/** Emits a `oneOf` with a `discriminator` whose members are all references. */
function emitDiscriminatedUnion(context: EmitContext, schema: JsonObject): string {
  const discriminator = objectAt(schema, "discriminator", context.pointer);
  assertKeys(discriminator, ["propertyName", "mapping"], `${context.pointer}/discriminator`);
  const propertyName = stringAt(discriminator, "propertyName", `${context.pointer}/discriminator`);
  const members = schemaList(context, schema.oneOf);
  if (!members.every(isPureReference)) {
    fail(context.pointer, "a discriminated oneOf must list only references");
  }
  const expressions = members.map((member, index) =>
    emitSchema(nested(context, "oneOf", String(index)), member),
  );
  return `z.discriminatedUnion(${literal(propertyName)}, [${expressions.join(", ")}])`;
}

/** Emits `allOf` as nested intersections. */
function emitAllOf(context: EmitContext, schema: JsonObject): string {
  const members = schemaList(context, schema.allOf);
  const expressions = members.map((member, index) =>
    emitSchema(nested(context, "allOf", String(index)), member),
  );
  return expressions.reduce((left, right) => `z.intersection(${left}, ${right})`);
}

/** Emits `const` as a literal. */
function emitLiteral(context: EmitContext, value: unknown): string {
  if (value === null) {
    return "z.null()";
  }
  if (!["string", "number", "boolean"].includes(typeof value)) {
    fail(context.pointer, "const must be a string, number, boolean or null");
  }
  return `z.literal(${literal(value)})`;
}

/** Emits `enum`: `z.enum` for strings, a union of literals otherwise. */
function emitEnum(context: EmitContext, values: unknown): string {
  if (!Array.isArray(values) || values.length === 0) {
    fail(context.pointer, "enum must be a non-empty array");
  }
  if (values.every((value) => typeof value === "string")) {
    return `z.enum(${literal(values)})`;
  }
  const literals = values.map((value) => emitLiteral(context, value));
  return literals.length === 1 ? (literals[0] ?? "") : `z.union([${literals.join(", ")}])`;
}

/** Returns the `type` of a schema as a list. */
function typeList(context: EmitContext, schema: JsonObject): string[] {
  const types = Array.isArray(schema.type) ? schema.type : [schema.type];
  for (const type of types) {
    if (typeof type !== "string" || !(type in keywordsByType)) {
      fail(context.pointer, `unsupported type ${literal(type)}`);
    }
  }
  return types as string[];
}

/** Emits a schema with `type`, which may list several types including `null`. */
function emitTyped(context: EmitContext, schema: JsonObject): string {
  const types = typeList(context, schema);
  assertKeywords(context, schema, ["type", ...types.flatMap((type) => keywordsByType[type] ?? [])]);
  const nonNull = types.filter((type) => type !== "null");
  if (nonNull.length === 0) {
    return "z.null()";
  }
  const expressions = nonNull.map((type) => emitForType(context, { ...schema, type }));
  const union = expressions.length === 1 ? (expressions[0] ?? "") : `z.union([${expressions.join(", ")}])`;
  return nonNull.length < types.length ? `${union}.nullable()` : union;
}

/** Emits a schema with exactly one non-null `type`. */
function emitForType(context: EmitContext, schema: JsonObject): string {
  switch (schema.type) {
    case "string":
      return emitString(context, schema);
    case "integer":
      return emitNumber(schema, "z.int()");
    case "number":
      return emitNumber(schema, "z.number()");
    case "boolean":
      return "z.boolean()";
    case "array":
      return emitArray(context, schema);
    case "object":
      return emitObject(context, schema);
    default:
      return fail(context.pointer, `unsupported type ${literal(schema.type)}`);
  }
}

/** Emits a string schema with its format, length and pattern. */
function emitString(context: EmitContext, schema: JsonObject): string {
  let expression = "z.string()";
  if (schema.format !== undefined) {
    const format = stringFormats[String(schema.format)];
    if (format === undefined) {
      fail(context.pointer, `unsupported string format ${literal(schema.format)}`);
    }
    expression = format;
  }
  expression += lengthChecks(schema, "Length");
  if (schema.pattern !== undefined) {
    expression += `.regex(${regexLiteral(context, schema.pattern)})`;
  }
  return expression;
}

/**
 * Writes a JSON Schema `pattern` as a regular expression with the `u` flag.
 * `new RegExp` with a string keeps the pattern exactly as in the document.
 */
function regexLiteral(context: EmitContext, pattern: unknown): string {
  if (typeof pattern !== "string" || !isValidPattern(pattern)) {
    fail(context.pointer, `pattern ${literal(pattern)} is not a valid ECMAScript regular expression`);
  }
  return `new RegExp(${literal(pattern)}, "u")`;
}

/** Tells whether a pattern compiles as a Unicode regular expression. */
function isValidPattern(pattern: string): boolean {
  try {
    return new RegExp(pattern, "u").source.length > 0;
  } catch {
    return false;
  }
}

/** Emits `.min()` and `.max()` from `min<suffix>` and `max<suffix>` (`Length`, `Items`). */
function lengthChecks(schema: JsonObject, suffix: string): string {
  const minimum = schema[`min${suffix}`];
  const maximum = schema[`max${suffix}`];
  return (
    (minimum === undefined ? "" : `.min(${literal(minimum)})`) +
    (maximum === undefined ? "" : `.max(${literal(maximum)})`)
  );
}

/** Emits an integer or number schema with its bounds. */
function emitNumber(schema: JsonObject, base: string): string {
  const minimum = schema.minimum === undefined ? "" : `.min(${literal(schema.minimum)})`;
  const maximum = schema.maximum === undefined ? "" : `.max(${literal(schema.maximum)})`;
  return `${base}${minimum}${maximum}`;
}

/** Emits an array schema with its item schema and size. */
function emitArray(context: EmitContext, schema: JsonObject): string {
  const items = isObject(schema.items) ? emitSchema(nested(context, "items"), schema.items) : "z.unknown()";
  return `z.array(${items})${lengthChecks(schema, "Items")}`;
}

/**
 * Emits an object schema. Declared properties become a `z.object` (unknown
 * members are stripped), `additionalProperties: false` a `z.strictObject`,
 * a schema for `additionalProperties` a record or catch-all, and an object
 * without properties a record of unknown values.
 */
function emitObject(context: EmitContext, schema: JsonObject): string {
  const additional = emitAdditionalProperties(context, schema.additionalProperties);
  const base = isObject(schema.properties)
    ? emitPropertiesObject(context, { schema, additional })
    : emitPropertylessObject(additional);
  return base + propertyCountChecks(schema);
}

/** The zod expression of `additionalProperties`: `false`, a schema, or `undefined` when any value is allowed. */
function emitAdditionalProperties(context: EmitContext, value: unknown): string | false | undefined {
  if (value === undefined || value === true) {
    return undefined;
  }
  if (value === false) {
    return false;
  }
  if (!isObject(value)) {
    fail(`${context.pointer}/additionalProperties`, "expected a boolean or a schema");
  }
  return emitSchema(nested(context, "additionalProperties"), value);
}

/** Emits an object without declared properties. */
function emitPropertylessObject(additional: string | false | undefined): string {
  if (additional === false) {
    return "z.strictObject({})";
  }
  return `z.record(z.string(), ${additional ?? "z.unknown()"})`;
}

/** Emits an object with declared properties. */
function emitPropertiesObject(
  context: EmitContext,
  input: { readonly schema: JsonObject; readonly additional: string | false | undefined },
): string {
  const properties = objectAt(input.schema, "properties", context.pointer);
  const required = stringsAt(input.schema, "required", context.pointer);
  const members = Object.entries(properties).map(([name, schema]) => {
    if (!isObject(schema)) {
      fail(`${context.pointer}/properties/${pointerSegment(name)}`, "expected a schema");
    }
    const requirement = required.includes(name) ? "required" : "optional";
    return emitObjectProperty(nested(context, "properties", name), { name, schema, requirement });
  });
  // Required without a declaration here, e.g. in an allOf member that only requires a property of another member.
  for (const undeclared of required.filter((name) => !(name in properties))) {
    members.push(`${propertyKey(undeclared)}: z.unknown().nonoptional(),`);
  }
  const factory = input.additional === false ? "z.strictObject" : "z.object";
  const object = `${factory}({\n${members.join("\n")}\n})`;
  return typeof input.additional === "string" ? `${object}.catchall(${input.additional})` : object;
}

/** Emits one property of an object schema with its JSDoc. */
function emitObjectProperty(context: EmitContext, input: PropertyInput): string {
  const expression = emitSchema(context, input.schema);
  const optional = input.requirement === "optional" ? ".optional()" : "";
  return `${jsDoc(schemaAnnotations(input.schema))}${propertyKey(input.name)}: ${expression}${optional},`;
}

/** Emits `minProperties` and `maxProperties` as refinements. */
function propertyCountChecks(schema: JsonObject): string {
  let checks = "";
  if (schema.minProperties !== undefined) {
    const count = literal(schema.minProperties);
    checks += `.refine((value) => Object.keys(value).length >= ${count}, { message: "Expected at least ${count} member(s)" })`;
  }
  if (schema.maxProperties !== undefined) {
    const count = literal(schema.maxProperties);
    checks += `.refine((value) => Object.keys(value).length <= ${count}, { message: "Expected at most ${count} member(s)" })`;
  }
  return checks;
}

/**
 * Emits the zod expression of a parameter value. Parameters arrive as
 * strings, so integers are coerced and booleans parsed with `z.stringbool()`;
 * a `default` fills in a missing parameter.
 */
function emitParameterValue(context: EmitContext, schema: JsonObject): string {
  const withDefault = (expression: string): string =>
    schema.default === undefined ? expression : `${expression}.default(${literal(schema.default)})`;
  if ("$ref" in schema) {
    const target = resolvePointer(context.document, stringAt(schema, "$ref", context.pointer));
    if (target.type !== "string") {
      fail(context.pointer, "a referenced parameter schema must be a string schema");
    }
    return withDefault(emitSchema(context, schema));
  }
  if (schema.type === "integer") {
    assertKeywords(context, schema, ["type", "minimum", "maximum"]);
    return withDefault(emitNumber(schema, "z.coerce.number().int()"));
  }
  if (schema.type === "boolean") {
    assertKeywords(context, schema, ["type"]);
    return withDefault("z.stringbool()");
  }
  const values = "const" in schema ? [schema.const] : Array.isArray(schema.enum) ? schema.enum : [];
  if (schema.type === "string" || (values.length > 0 && values.every((value) => typeof value === "string"))) {
    return withDefault(emitSchema(context, schema));
  }
  return fail(context.pointer, "parameters must be strings, integers, booleans or string constants");
}

/** Finds every operation in `paths`, in document order. */
function collectOperations(document: JsonObject): OperationSource[] {
  const paths = objectAt(document, "paths", "#");
  const documentServers = serverUrls(document, "#");
  const operations: OperationSource[] = [];
  for (const [path, pathItem] of Object.entries(paths)) {
    const pointer = `#/paths/${pointerSegment(path)}`;
    if (!isObject(pathItem)) {
      fail(pointer, "expected a path item");
    }
    assertKeys(pathItem, [...httpMethods, "servers"], pointer);
    const servers = "servers" in pathItem ? serverUrls(pathItem, pointer) : documentServers;
    for (const method of httpMethods) {
      if (isObject(pathItem[method])) {
        operations.push({ path, method, operation: pathItem[method], servers });
      }
    }
  }
  return operations;
}

/** Returns the URLs of the `servers` of a document or path item. */
function serverUrls(owner: JsonObject, pointer: string): string[] {
  const servers = owner.servers;
  if (!Array.isArray(servers)) {
    fail(`${pointer}/servers`, "expected a list of servers");
  }
  return servers.map((server, index) => {
    if (!isObject(server)) {
      fail(`${pointer}/servers/${index}`, "expected a server object");
    }
    assertKeys(server, ["url", "description", "variables"], `${pointer}/servers/${index}`);
    return stringAt(server, "url", `${pointer}/servers/${index}`);
  });
}

/** Returns the security alternatives of an operation as lists of scheme names; empty means public. */
function securityRequirements(document: JsonObject, operation: JsonObject, pointer: string): string[][] {
  const requirements = "security" in operation ? operation.security : document.security;
  if (!Array.isArray(requirements)) {
    fail(`${pointer}/security`, "expected a list of security requirements");
  }
  const schemes = objectAt(objectAt(document, "components", "#"), "securitySchemes", "#/components");
  return requirements.map((requirement, index) => {
    if (!isObject(requirement)) {
      fail(`${pointer}/security/${index}`, "expected a security requirement");
    }
    return Object.entries(requirement).map(([scheme, scopes]) => {
      if (!(scheme in schemes)) {
        fail(`${pointer}/security/${index}`, `unknown security scheme "${scheme}"`);
      }
      if (!Array.isArray(scopes) || scopes.length > 0) {
        fail(`${pointer}/security/${index}`, "scopes on security requirements are not supported");
      }
      return scheme;
    });
  });
}

/** Builds the generated output of one operation: parameter, body and response schemas and the route table entry. */
function emitOperation(document: JsonObject, source: OperationSource): OperationOutput {
  const pointer = `#/paths/${pointerSegment(source.path)}/${source.method}`;
  const { operation } = source;
  assertKeys(
    operation,
    [
      "tags",
      "operationId",
      "summary",
      "description",
      "parameters",
      "requestBody",
      "responses",
      "security",
      "x-fundus-permission",
      "x-fundus-events",
    ],
    pointer,
  );
  const operationId = stringAt(operation, "operationId", pointer);
  if (!/^[a-z][A-Za-z0-9]*$/.test(operationId)) {
    fail(`${pointer}/operationId`, "operationId must be camelCase");
  }
  const schemas: NamedSchema[] = [];
  const imports = new Set<string>();
  const fields: string[] = [
    `operationId: ${literal(operationId)},`,
    `method: ${literal(source.method.toUpperCase())},`,
    `path: ${literal(source.path)},`,
    `servers: ${literal(source.servers)},`,
    `tags: ${literal(stringsAt(operation, "tags", pointer))},`,
    `permission: ${literal(stringAt(operation, "x-fundus-permission", pointer))},`,
    `events: ${literal(stringsAt(operation, "x-fundus-events", pointer))},`,
    `security: ${literal(securityRequirements(document, operation, pointer))},`,
  ];
  const describe = (part: string): string =>
    `${part} of \`${operationId}\` (${source.method.toUpperCase()} ${source.path}).`;
  for (const parameterSchema of emitParameterSets(document, { operationId, operation, pointer, describe })) {
    schemas.push(parameterSchema.schema);
    fields.push(`${parameterSchema.field}: ${parameterSchema.schema.schemaName},`);
    imports.add(parameterSchema.schema.schemaName);
  }
  if ("requestBody" in operation) {
    const body = emitRequestBody(document, { operationId, operation, pointer, describe });
    schemas.push(...body.schemas);
    fields.push(body.field);
    for (const name of body.imports) imports.add(name);
  }
  const responses = emitResponses(document, { operationId, operation, pointer, describe });
  schemas.push(...responses.schemas);
  fields.push(responses.field);
  for (const name of responses.imports) imports.add(name);
  const documentation = jsDoc([
    typeof operation.summary === "string" ? operation.summary : undefined,
    typeof operation.description === "string" ? operation.description : undefined,
    `\`${source.method.toUpperCase()} ${source.path}\``,
  ]);
  const entry = `${documentation}${operationId}: {\n${fields.join("\n")}\n},`;
  return { schemas, entry, imports };
}

/** What the functions that emit the parts of one operation need. */
interface OperationPartInput {
  /** The operation id. */
  readonly operationId: string;
  /** The operation object. */
  readonly operation: JsonObject;
  /** JSON pointer of the operation. */
  readonly pointer: string;
  /** Builds the JSDoc sentence for a part, e.g. "Query parameters of `listUsers` (GET /organization/users)." */
  readonly describe: (part: string) => string;
}

/** Field names of the route table entry per parameter location. */
const parameterFields: Record<ParameterLocation, string> = {
  path: "pathParameters",
  query: "queryParameters",
  header: "headerParameters",
};

/** One parameter, emitted as a member of the `z.object` of its location. */
interface EmittedParameter {
  /** Where the parameter is sent. */
  readonly location: ParameterLocation;
  /** Key in the parameter object: the name, lower-case for headers. */
  readonly key: string;
  /** The object member with its JSDoc. */
  readonly member: string;
  /** Schema constants the member refers to. */
  readonly imports: Set<string>;
}

/**
 * Emits one parameter. Header names are lower-case, as Node.js delivers
 * them; a parameter with a `default` is never missing after parsing.
 */
function emitParameter(
  document: JsonObject,
  input: { readonly reference: unknown; readonly pointer: string },
): EmittedParameter {
  const { reference } = input;
  const context: EmitContext = { document, pointer: input.pointer, imports: new Set() };
  if (!isObject(reference)) {
    fail(context.pointer, "expected a parameter");
  }
  const parameter = resolveComponent(context.document, reference, "parameters");
  assertKeys(parameter, ["name", "in", "required", "schema", "description", "examples"], context.pointer);
  const location = stringAt(parameter, "in", context.pointer);
  if (!(location in parameterFields)) {
    fail(context.pointer, `unsupported parameter location "${location}"`);
  }
  const name = stringAt(parameter, "name", context.pointer);
  const key = location === "header" ? name.toLowerCase() : name;
  if (location === "path" && parameter.required !== true) {
    fail(context.pointer, "path parameters must be required");
  }
  const schema = objectAt(parameter, "schema", context.pointer);
  const value = emitParameterValue(nested(context, "schema"), schema);
  const optional = parameter.required === true || schema.default !== undefined ? "" : ".optional()";
  const description = typeof parameter.description === "string" ? parameter.description : undefined;
  const documentation = jsDoc([description, ...schemaAnnotations(schema)]);
  const member = `${documentation}${propertyKey(key)}: ${value}${optional},`;
  return { location: location as ParameterLocation, key, member, imports: context.imports };
}

/** Emits one `z.object` per parameter location (path, query, header) that the operation uses. */
function emitParameterSets(
  document: JsonObject,
  input: OperationPartInput,
): { readonly field: string; readonly schema: NamedSchema }[] {
  const parameters = Array.isArray(input.operation.parameters) ? input.operation.parameters : [];
  const emitted = parameters.map((reference: unknown, index: number) =>
    emitParameter(document, { reference, pointer: `${input.pointer}/parameters/${index}` }),
  );
  const locations = Object.keys(parameterFields) as ParameterLocation[];
  return locations.flatMap((location) => {
    const members = emitted.filter((parameter) => parameter.location === location);
    if (members.length === 0) {
      return [];
    }
    const keys = members.map((parameter) => parameter.key);
    if (new Set(keys).size !== keys.length) {
      fail(`${input.pointer}/parameters`, `duplicate ${location} parameter`);
    }
    const pascalLocation = toPascalCase(location);
    const typeName = `${toPascalCase(input.operationId)}${pascalLocation}Parameters`;
    const expression = `z.object({\n${members.map((parameter) => parameter.member).join("\n")}\n})`;
    const schemaImports = new Set(members.flatMap((parameter) => [...parameter.imports]));
    return [
      {
        field: parameterFields[location],
        schema: {
          schemaName: `${toCamelCase(typeName)}Schema`,
          typeName,
          documentation: input.describe(`${pascalLocation} parameters`),
          expression,
          imports: schemaImports,
        },
      },
    ];
  });
}

/** Returns the only media type of a `content` map with its media type object, or fails. */
function singleMediaType(content: JsonObject, pointer: string): { contentType: string; media: JsonObject } {
  const entries = Object.entries(content);
  const first = entries[0];
  if (entries.length !== 1 || first === undefined || !isObject(first[1])) {
    fail(pointer, "exactly one media type is supported per request body or response");
  }
  assertKeys(
    first[1],
    ["schema", "examples", "example", "x-event-schema"],
    `${pointer}/${pointerSegment(first[0])}`,
  );
  return { contentType: first[0], media: first[1] };
}

/**
 * Turns the schema of a body into the name of a schema constant: a pure
 * reference uses the component's constant, an inline schema gets its own
 * file named after `typeName`.
 */
function bodySchema(
  document: JsonObject,
  input: {
    readonly schema: JsonObject;
    readonly pointer: string;
    readonly typeName: string;
    readonly documentation: string;
  },
): { readonly schemaName: string; readonly named?: NamedSchema } {
  const imports = new Set<string>();
  const context: EmitContext = { document, pointer: input.pointer, imports };
  if (isPureReference(input.schema)) {
    return { schemaName: emitSchema(context, { $ref: input.schema.$ref }) };
  }
  const named: NamedSchema = {
    schemaName: `${toCamelCase(input.typeName)}Schema`,
    typeName: input.typeName,
    documentation: input.documentation,
    expression: emitSchema(context, input.schema),
    imports,
  };
  return { schemaName: named.schemaName, named };
}

/** Emits the `requestBody` field of a route table entry. */
function emitRequestBody(
  document: JsonObject,
  input: OperationPartInput,
): { readonly field: string; readonly schemas: NamedSchema[]; readonly imports: Set<string> } {
  const pointer = `${input.pointer}/requestBody`;
  const requestBody = objectAt(input.operation, "requestBody", input.pointer);
  assertKeys(requestBody, ["required", "content", "description"], pointer);
  const { contentType, media } = singleMediaType(
    objectAt(requestBody, "content", pointer),
    `${pointer}/content`,
  );
  const body = bodySchema(document, {
    schema: objectAt(media, "schema", `${pointer}/content`),
    pointer: `${pointer}/content/schema`,
    typeName: `${toPascalCase(input.operationId)}RequestBody`,
    documentation: input.describe("Request body"),
  });
  const requirement = requestBody.required === true ? "required" : "optional";
  const field = `requestBody: { contentType: ${literal(contentType)}, requirement: ${literal(requirement)}, schema: ${body.schemaName} },`;
  return {
    field,
    schemas: body.named === undefined ? [] : [body.named],
    imports: new Set([body.schemaName]),
  };
}

/** Emits the `responses` field of a route table entry, keyed by status. */
function emitResponses(
  document: JsonObject,
  input: OperationPartInput,
): { readonly field: string; readonly schemas: NamedSchema[]; readonly imports: Set<string> } {
  const responses = objectAt(input.operation, "responses", input.pointer);
  const schemas: NamedSchema[] = [];
  const imports = new Set<string>();
  const entries = Object.entries(responses).map(([status, response]) => {
    const pointer = `${input.pointer}/responses/${status}`;
    if (!/^([1-5][0-9][0-9]|[1-5]XX|default)$/.test(status) || !isObject(response)) {
      fail(pointer, "expected a status code and a response object");
    }
    const output = emitResponse(document, { operationId: input.operationId, status, response, pointer });
    if (output.named !== undefined) schemas.push(output.named);
    for (const name of output.imports) imports.add(name);
    return output.entry;
  });
  return { field: `responses: {\n${entries.join("\n")}\n},`, schemas, imports };
}

/** Emits one response of a route table entry: content type, schema, header names. */
function emitResponse(
  document: JsonObject,
  input: ResponseInput,
): { readonly entry: string; readonly named?: NamedSchema; readonly imports: Set<string> } {
  const reference = typeof input.response.$ref === "string" ? input.response.$ref : undefined;
  const response = resolveComponent(document, input.response, "responses");
  const pointer = reference ?? input.pointer;
  assertKeys(response, ["description", "content", "headers"], pointer);
  const fields: string[] = [];
  const imports = new Set<string>();
  let named: NamedSchema | undefined;
  if ("content" in response) {
    const { contentType, media } = singleMediaType(
      objectAt(response, "content", pointer),
      `${pointer}/content`,
    );
    const componentName = reference?.split("/").pop();
    const typeName =
      componentName === undefined
        ? `${toPascalCase(input.operationId)}Response${input.status}`
        : `${componentName}Response`;
    const body = bodySchema(document, {
      schema: objectAt(media, "schema", `${pointer}/content`),
      pointer: `${pointer}/content/schema`,
      typeName,
      documentation:
        componentName === undefined
          ? `Response ${input.status} of \`${input.operationId}\`.`
          : `Body of the \`${componentName}\` response.`,
    });
    named = body.named;
    imports.add(body.schemaName);
    fields.push(`contentType: ${literal(contentType)},`, `schema: ${body.schemaName},`);
    if ("x-event-schema" in media) {
      const eventSchema = objectAt(media, "x-event-schema", `${pointer}/content`);
      if (!isPureReference(eventSchema)) {
        fail(`${pointer}/content/x-event-schema`, "x-event-schema must be a reference");
      }
      const eventName = emitSchema({ document, pointer, imports }, { $ref: eventSchema.$ref });
      fields.push(`eventSchema: ${eventName},`);
    }
  }
  fields.push(`headers: ${literal(responseHeaderNames(document, response, pointer))},`);
  const description = typeof response.description === "string" ? response.description : undefined;
  const entry = `${jsDoc([description])}${literal(input.status)}: {\n${fields.join("\n")}\n},`;
  return named === undefined ? { entry, imports } : { entry, named, imports };
}

/** Returns the names of the headers a response documents. */
function responseHeaderNames(document: JsonObject, response: JsonObject, pointer: string): string[] {
  if (!("headers" in response)) {
    return [];
  }
  const headers = objectAt(response, "headers", pointer);
  return Object.entries(headers).map(([name, header]) => {
    if (!isObject(header)) {
      fail(`${pointer}/headers/${pointerSegment(name)}`, "expected a header object");
    }
    assertKeys(
      resolveComponent(document, header, "headers"),
      ["schema", "description"],
      `${pointer}/headers`,
    );
    return name;
  });
}

/** Builds the named schema of a component schema. */
function emitComponentSchema(
  document: JsonObject,
  input: { readonly name: string; readonly schema: JsonObject },
): NamedSchema {
  if (!/^[A-Z][A-Za-z0-9]*$/.test(input.name) || reservedTypeNames.includes(input.name)) {
    fail(`#/components/schemas/${input.name}`, "component schema names must be PascalCase and not reserved");
  }
  const imports = new Set<string>();
  const context: EmitContext = { document, pointer: `#/components/schemas/${input.name}`, imports };
  const expression = emitSchema(context, input.schema);
  imports.delete(componentSchemaName(input.name));
  return {
    schemaName: componentSchemaName(input.name),
    typeName: input.name,
    documentation: [
      ...schemaAnnotations(input.schema),
      `Schema \`${input.name}\` of the OpenAPI document.`,
    ].join("\n\n"),
    expression,
    imports,
  };
}

/**
 * Fails when component schemas reference each other in a cycle: generated
 * constants are imported from each other, so a cycle would need `z.lazy`,
 * which the generator does not support.
 */
function assertNoReferenceCycles(schemas: JsonObject): void {
  const dependencies = new Map<string, Set<string>>();
  for (const [name, schema] of Object.entries(schemas)) {
    const found = new Set<string>();
    collectReferences(schema, found);
    dependencies.set(name, found);
  }
  const done = new Set<string>();
  const visit = (name: string, path: readonly string[]): void => {
    if (path.includes(name)) {
      fail(
        `#/components/schemas/${name}`,
        `recursive schemas are not supported (${[...path, name].join(" → ")})`,
      );
    }
    if (done.has(name)) {
      return;
    }
    for (const dependency of dependencies.get(name) ?? []) {
      visit(dependency, [...path, name]);
    }
    done.add(name);
  };
  for (const name of dependencies.keys()) {
    visit(name, []);
  }
}

/** Collects the names of the component schemas a schema refers to, including pointers into them. */
function collectReferences(value: unknown, found: Set<string>): void {
  if (Array.isArray(value)) {
    for (const item of value) collectReferences(item, found);
    return;
  }
  if (!isObject(value)) {
    return;
  }
  const match = typeof value.$ref === "string" ? /^#\/components\/schemas\/([^/]+)/.exec(value.$ref) : null;
  if (match?.[1] !== undefined) {
    found.add(match[1]);
  }
  for (const [key, child] of Object.entries(value)) {
    if (key !== "examples") collectReferences(child, found);
  }
}

/** Writes the import lines for schema constants, relative to the importing file. */
function importLines(names: Iterable<string>, prefix: string): string {
  return [...names]
    .toSorted()
    .map((name) => `import { ${name} } from "${prefix}${name}.ts";`)
    .join("\n");
}

/** Builds the files of a named schema: the zod constant in `schemas/` and its type in `interfaces/`. */
function schemaFiles(schema: NamedSchema, header: string): GeneratedFile[] {
  return [
    schemaFile({ schema, header }),
    {
      path: `interfaces/${schema.typeName}.ts`,
      content: [
        jsDoc([`@file ${header}`]),
        'import type { z } from "zod";',
        `import type { ${schema.schemaName} } from "../schemas/${schema.schemaName}.ts";`,
        "",
        `${jsDoc([schema.documentation])}export type ${schema.typeName} = z.infer<typeof ${schema.schemaName}>;`,
        "",
      ].join("\n"),
    },
  ];
}

/** Builds the file of one zod constant in `schemas/`. */
function schemaFile(input: SchemaFileInput): GeneratedFile {
  const { schema } = input;
  return {
    path: `schemas/${schema.schemaName}.ts`,
    content: [
      jsDoc([`@file ${input.header}`]),
      'import { z } from "zod";',
      importLines(schema.imports, "./"),
      "",
      `${jsDoc([schema.documentation])}export const ${schema.schemaName} = ${schema.expression};`,
      "",
    ].join("\n"),
  };
}

/** Builds `operations.ts`, the route table keyed by `operationId`. */
function operationsFile(outputs: readonly OperationOutput[], header: string): GeneratedFile {
  const imports = new Set<string>();
  for (const output of outputs) {
    for (const name of output.imports) imports.add(name);
  }
  return {
    path: "operations.ts",
    content: [
      jsDoc([`@file ${header}`]),
      'import type { OperationDefinition } from "@fundusstack/server";',
      importLines(imports, "./schemas/"),
      "",
      jsDoc([
        "The route table of the API: one entry per `operationId` with method, path template, servers, permission (`x-fundus-permission`), emitted events (`x-fundus-events`), security alternatives (empty: public), the zod schemas of parameters and body, and every documented response status.",
      ]) +
        `export const operations = {\n${outputs.map((output) => output.entry).join("\n")}\n} as const satisfies Record<string, OperationDefinition>;`,
      "",
    ].join("\n"),
  };
}

/** The type of the route table's keys; the other interfaces come from `@fundusstack/server`. */
function operationIdFile(header: string): GeneratedFile {
  return {
    path: "interfaces/OperationId.ts",
    content: `${jsDoc([`@file ${header}`])}import type { operations } from "../operations.ts";\n\n${jsDoc(["The `operationId` of an operation of the API."])}export type OperationId = keyof typeof operations;\n`,
  };
}

/**
 * Drops repeated schemas: an inline schema of a component response is
 * emitted for every operation that uses the response, but written once.
 */
function uniqueSchemas(schemas: readonly NamedSchema[]): NamedSchema[] {
  const byName = new Map<string, NamedSchema>();
  for (const schema of schemas) {
    const existing = byName.get(schema.schemaName);
    if (existing !== undefined && existing.expression !== schema.expression) {
      fail(schema.schemaName, "two different schemas would get the same name");
    }
    byName.set(schema.schemaName, schema);
  }
  return [...byName.values()];
}

/** Fails when two generated files would have the same path. */
function assertUniquePaths(files: readonly GeneratedFile[]): void {
  const seen = new Set<string>();
  for (const file of files) {
    if (seen.has(file.path.toLowerCase())) {
      fail(file.path, "two generated files would have the same name");
    }
    seen.add(file.path.toLowerCase());
  }
}

/** Reads the document and checks the parts outside paths and component schemas. */
function readDocument(documentPath: string): JsonObject {
  const document: unknown = parse(readFileSync(documentPath, "utf8"));
  if (!isObject(document)) {
    fail("#", "the document is not an object");
  }
  if (typeof document.openapi !== "string" || !document.openapi.startsWith("3.1.")) {
    fail("#/openapi", "only OpenAPI 3.1 is supported");
  }
  assertKeys(document, ["openapi", "info", "servers", "security", "tags", "paths", "components"], "#");
  const components = objectAt(document, "components", "#");
  assertKeys(
    components,
    ["securitySchemes", "schemas", "responses", "parameters", "headers", "examples"],
    "#/components",
  );
  return document;
}

/** Generates every file of the output directory from the document. */
function generate(document: JsonObject, header: string): GeneratedFile[] {
  const componentSchemas = objectAt(objectAt(document, "components", "#"), "schemas", "#/components");
  assertNoReferenceCycles(componentSchemas);
  const files: GeneratedFile[] = [operationIdFile(header)];
  for (const [name, schema] of Object.entries(componentSchemas)) {
    if (!isObject(schema)) {
      fail(`#/components/schemas/${name}`, "expected a schema");
    }
    files.push(...schemaFiles(emitComponentSchema(document, { name, schema }), header));
  }
  const operationIds = new Set<string>();
  const outputs = collectOperations(document).map((source) => {
    const output = emitOperation(document, source);
    const operationId = String(source.operation.operationId);
    if (operationIds.has(operationId)) {
      fail(
        `#/paths/${pointerSegment(source.path)}/${source.method}`,
        `duplicate operationId "${operationId}"`,
      );
    }
    operationIds.add(operationId);
    return output;
  });
  for (const schema of uniqueSchemas(outputs.flatMap((output) => output.schemas))) {
    files.push(...schemaFiles(schema, header));
  }
  files.push(operationsFile(outputs, header));
  assertUniquePaths(files);
  return files;
}

/** Replaces the output directory with the given files. */
function writeFiles(outputDirectory: string, files: readonly GeneratedFile[]): void {
  rmSync(outputDirectory, { recursive: true, force: true });
  for (const file of files) {
    const path = join(outputDirectory, file.path);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, file.content);
  }
}

/**
 * Generates the contract of a service from its OpenAPI document: deletes
 * `outputDirectory` and writes the zod schemas (`schemas/`), their types
 * (`interfaces/`) and the route table `operations.ts`, whose entries are
 * `OperationDefinition`s. Every file starts with `header`. Returns how many
 * files it wrote. Format the output afterwards; never edit it by hand.
 */
export function generateContract(input: GenerateContractInput): number {
  const files = generate(readDocument(input.documentPath), input.header);
  writeFiles(input.outputDirectory, files);
  return files.length;
}
