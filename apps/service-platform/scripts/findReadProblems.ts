/** The query parameters of the cursor pagination profile every list accepts (policy 08 § 8.9 (1)). */
const PAGE_PARAMETERS: readonly string[] = ["page[size]", "page[after]", "page[before]"];

/**
 * Paths that are not JSON:API yet: FUN-250 moves health and version. Their
 * `GET` is neither a list nor a single resource.
 */
const NOT_YET_JSON_API: ReadonlySet<string> = new Set(["/health/live", "/health/ready", "/version"]);

/** An OpenAPI value that may be a reference into `components`. */
export type MaybeReference = Readonly<Record<string, unknown>>;

/** The parts of a `GET` that say whether it reads a list or one resource. */
export interface ReadOfOperation {
  /** The protocol the operation implements instead of JSON:API. */
  "x-fundus-protocol"?: string;
  /** The parameters, inline or by reference. */
  parameters?: readonly MaybeReference[];
  /** The responses by status, inline or by reference. */
  responses?: Readonly<Record<string, MaybeReference>>;
}

/** Shared components by kind and name, to resolve references. */
export type Components = Readonly<Record<string, Readonly<Record<string, unknown>>>>;

/** The value a `$ref` of `#/components/<kind>/<name>` points to, followed until it is no reference. */
export function resolve(value: unknown, components: Components): MaybeReference | undefined {
  let current = value;
  for (let depth = 0; depth < 10; depth += 1) {
    if (typeof current !== "object" || current === null) return undefined;
    const reference = (current as MaybeReference)["$ref"];
    if (typeof reference !== "string") return current as MaybeReference;
    const [, , kind = "", name = ""] = reference.split("/");
    current = components[kind]?.[name];
  }
  return undefined;
}

/** Whether the successful JSON:API response of a `GET` has an array as its primary data. */
export function readsList(operation: ReadOfOperation, components: Components): boolean | undefined {
  const response = resolve(operation.responses?.["200"], components);
  const content = response?.["content"] as Readonly<Record<string, MaybeReference>> | undefined;
  const schema = resolve(content?.["application/vnd.api+json"]?.["schema"], components);
  const properties = schema?.["properties"] as Readonly<Record<string, unknown>> | undefined;
  const data = resolve(properties?.["data"], components);
  if (data === undefined) return undefined;
  return data["type"] === "array";
}

/**
 * The problems of one `GET` with policy 08 § 8.9: a list (primary data is
 * an array) must accept `page[size]`, `page[after]` and `page[before]`
 * (1), a single resource must document its `ETag` (4). An operation of a
 * protocol (`x-fundus-protocol`) is neither.
 */
export function findReadProblems(path: string, operation: ReadOfOperation, components: Components): string[] {
  if (operation["x-fundus-protocol"] !== undefined || NOT_YET_JSON_API.has(path)) return [];
  const list = readsList(operation, components);
  if (list === undefined) return ["has no JSON:API response 200 with primary data."];
  if (list) {
    const accepted = new Set(
      (operation.parameters ?? [])
        .map((parameter) => resolve(parameter, components))
        .filter((parameter) => parameter?.["in"] === "query")
        .map((parameter) => parameter?.["name"]),
    );
    const missing = PAGE_PARAMETERS.filter((name) => !accepted.has(name));
    return missing.length === 0 ? [] : [`is a list without ${missing.join(", ")} (policy 08 § 8.9 (1)).`];
  }
  const headers = resolve(operation.responses?.["200"], components)?.["headers"] as
    | Readonly<Record<string, unknown>>
    | undefined;
  return headers?.["ETag"] === undefined ? ["reads one resource without an ETag (policy 08 § 8.9 (4))."] : [];
}
