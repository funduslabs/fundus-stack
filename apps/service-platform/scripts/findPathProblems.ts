import { type Components, type MaybeReference, readsList, resolve } from "./findReadProblems.ts";

/** The prefix of every operation of the platform's API but the `/.well-known/` ones (policy 08 § 8.2 (1)). */
const PREFIX = "/api/platform/v1/";

/** A static path segment: lowercase kebab-case (07 Code style § 7.4 (1)). */
const SEGMENT_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

/** A path parameter: `{name}`. */
const PARAMETER_PATTERN = /^\{([^}]+)\}$/u;

/** The rest of an `operationId` after its verb: `<Resource>` (policy 08 § 8.5 (1)). */
const RESOURCE_PATTERN = /^[A-Z][A-Za-z0-9]*$/u;

/**
 * Operations not renamed yet, by `METHOD path`: FUN-250 renames them in its
 * parts C (`auth/*`), D (`organization/*`) and E (the rest), and each part
 * removes its entries. An entry whose operation no longer exists fails the
 * export (`findStaleExceptions`).
 */
const NOT_YET_RENAMED: ReadonlySet<string> = new Set([
  // Part C: auth/*.
  "DELETE /api/platform/v1/auth/delegations/{id}",
  "POST /api/platform/v1/auth/authorizations/{id}/decision",
  "POST /api/platform/v1/auth/mfa-factors/{id}/codes",
  "POST /api/platform/v1/auth/sign-ins/{id}/enroll-mfa",
  "POST /api/platform/v1/auth/sign-ins/{id}/resend-code",
  "POST /api/platform/v1/auth/sign-ins/{id}/verify-email-code",
  "POST /api/platform/v1/auth/sign-ins/{id}/verify-mfa",
  // Part D: organization/*.
  "DELETE /api/platform/v1/organization/service-accounts/{id}/credentials/{credentialId}",
  "DELETE /api/platform/v1/organization/service-accounts/{id}/relationships/permissions",
  "DELETE /api/platform/v1/organization/service-accounts/{id}/relationships/roles",
  "DELETE /api/platform/v1/organization/teams/{id}/relationships/members",
  "DELETE /api/platform/v1/organization/teams/{id}/relationships/permissions",
  "DELETE /api/platform/v1/organization/teams/{id}/relationships/roles",
  "DELETE /api/platform/v1/organization/users/{id}/applications/{applicationId}",
  "DELETE /api/platform/v1/organization/users/{id}/relationships/permissions",
  "DELETE /api/platform/v1/organization/users/{id}/relationships/roles",
  "DELETE /api/platform/v1/organization/users/{id}/sessions",
  "DELETE /api/platform/v1/organization/users/{id}/sessions/{sessionId}",
  "GET /api/platform/v1/organization/service-accounts/{id}/credentials",
  "GET /api/platform/v1/organization/service-accounts/{id}/credentials/{credentialId}",
  "GET /api/platform/v1/organization/users/{id}/applications",
  "GET /api/platform/v1/organization/users/{id}/applications/{applicationId}",
  "GET /api/platform/v1/organization/users/{id}/mfa",
  "GET /api/platform/v1/organization/users/{id}/sessions",
  "GET /api/platform/v1/organization/users/{id}/sessions/{sessionId}",
  "POST /api/platform/v1/organization/service-accounts/{id}/credentials",
  "POST /api/platform/v1/organization/users/{id}/mfa/{mfaId}/reset",
  // Part E: the rest.
  "GET /api/platform/v1/deletion-confirmations/{eventType}",
  "GET /api/platform/v1/webhook/deliveries",
  "GET /api/platform/v1/webhook/deliveries/{id}",
  "GET /api/platform/v1/webhook/subscriptions",
  "GET /api/platform/v1/webhook/subscriptions/{id}",
  "PATCH /api/platform/v1/webhook/subscriptions/{id}",
  "POST /api/platform/v1/auth/invitations/accept",
  "POST /api/platform/v1/authz/evaluations",
  "POST /api/platform/v1/events",
  "POST /api/platform/v1/tenants/{id}/resend-owner-invitation",
  "POST /api/platform/v1/tenants/{id}/reset-owner-access",
  "POST /api/platform/v1/webhook/subscriptions/{id}/rotate-secret",
]);

/** The entries of `NOT_YET_RENAMED` whose operation is not in the document. */
export function findStaleExceptions(operations: ReadonlySet<string>): string[] {
  return [...NOT_YET_RENAMED]
    .filter((operation) => !operations.has(operation))
    .map(
      (operation) =>
        `${operation} is listed as not renamed yet but no longer exists; remove it from NOT_YET_RENAMED.`,
    );
}

/** The parts of an operation that its path and name are checked against. */
export interface PathOfOperation {
  /** The `operationId`. */
  operationId?: string;
  /** The protocol the operation implements instead of JSON:API. */
  "x-fundus-protocol"?: string;
  /** The responses by status, inline or by reference. */
  responses?: Readonly<Record<string, MaybeReference>>;
}

/** One operation of the document. */
export interface PathInput {
  /** The path template. */
  readonly path: string;
  /** The method, lower case. */
  readonly method: string;
  /** The operation. */
  readonly operation: PathOfOperation;
  /** The `GET` of the same path, if any. */
  readonly read?: PathOfOperation | undefined;
}

/** `service-accounts` → `ServiceAccounts`. */
function pascalOf(segment: string): string {
  return segment
    .split("-")
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join("");
}

/** `service-accounts` → `serviceAccount`, `webhook-deliveries` → `webhookDelivery`. */
function singularCamelOf(segment: string): string {
  const pascal = pascalOf(segment);
  const singular = pascal.endsWith("ies") ? `${pascal.slice(0, -3)}y` : pascal.replace(/s$/u, "");
  return `${singular.charAt(0).toLowerCase()}${singular.slice(1)}`;
}

/** The resource types of the primary data of the operation's successful response. */
function typesOf(operation: PathOfOperation, components: Components): string[] {
  const response = resolve(operation.responses?.["200"] ?? operation.responses?.["201"], components);
  const content = response?.["content"] as Readonly<Record<string, MaybeReference>> | undefined;
  const schema = resolve(content?.["application/vnd.api+json"]?.["schema"], components);
  const properties = schema?.["properties"] as Readonly<Record<string, unknown>> | undefined;
  let data = resolve(properties?.["data"], components);
  if (data?.["type"] === "array") data = resolve(data["items"], components);
  return typesOfResource(data, components, 0);
}

/** The `type` values a resource schema allows, through `allOf`, `oneOf` and `anyOf`. */
function typesOfResource(
  schema: MaybeReference | undefined,
  components: Components,
  depth: number,
): string[] {
  if (schema === undefined || depth > 8) return [];
  const parts = (schema["allOf"] ?? schema["oneOf"] ?? schema["anyOf"]) as readonly unknown[] | undefined;
  if (parts !== undefined) {
    return parts.flatMap((part) => typesOfResource(resolve(part, components), components, depth + 1));
  }
  const properties = schema["properties"] as Readonly<Record<string, unknown>> | undefined;
  const type = resolve(properties?.["type"], components);
  if (typeof type?.["const"] === "string") return [type["const"]];
  if (Array.isArray(type?.["enum"])) return type["enum"].filter((value) => typeof value === "string");
  return [];
}

/** How an operation acts, which decides its verb and which path parameter addresses its resource. */
type Shape = "list" | "get" | "create" | "update" | "delete" | "add" | "command";

/**
 * The shape of an operation by its method and path: a `POST` to a
 * relationship adds to it, a `POST` to a segment after a resource
 * (`{id}` or `current`) is a command unless that path is a collection
 * (its `GET` lists), and every other `POST` creates.
 */
function shapeOf(input: PathInput, segments: readonly string[], components: Components): Shape {
  const { method, operation, read } = input;
  if (method === "get") return readsList(operation, components) === true ? "list" : "get";
  if (method === "patch") return "update";
  if (method === "delete") return "delete";
  if (segments.at(-2) === "relationships") return "add";
  const resource = segments.at(-2) ?? "";
  const afterResource = PARAMETER_PATTERN.test(resource) || resource === "current";
  const isCollection = read !== undefined && readsList(read, components) === true;
  return afterResource && !isCollection ? "command" : "create";
}

/**
 * The problems of one operation with policy 08 § 8.2 (1), § 8.5 (1) and
 * § 8.6 (1) and (4), and 07 Code style § 7.4 (1):
 * - the path starts with `/api/platform/v1/` or `/.well-known/`;
 * - every static segment is lowercase kebab-case;
 * - the parameter that addresses the resource is `{id}`, every parent is
 *   `{<type>Id}`, named after the collection segment before it;
 * - the collection segment of the resource equals its `type`;
 * - the `operationId` is `<verb><Resource>`: `list`, `get`, `create`,
 *   `update`, `delete`, or the verb of a command's last segment.
 * An operation of a protocol (`x-fundus-protocol`) is checked only for its
 * prefix, since its path and name follow the protocol.
 */
export function findPathProblems(input: PathInput, components: Components): string[] {
  const { path, operation } = input;
  if (path.startsWith("/.well-known/")) return [];
  if (NOT_YET_RENAMED.has(`${input.method.toUpperCase()} ${path}`)) return [];
  if (!path.startsWith(PREFIX)) return [`does not start with ${PREFIX} (policy 08 § 8.2 (1)).`];
  if (operation["x-fundus-protocol"] !== undefined) return [];
  const segments = path.slice(PREFIX.length).split("/");
  const problems = segments
    .filter((segment) => !PARAMETER_PATTERN.test(segment) && !SEGMENT_PATTERN.test(segment))
    .map(
      (segment) => `has the segment ${segment}, which is not lowercase kebab-case (07 Code style § 7.4 (1)).`,
    );
  const shape = shapeOf(input, segments, components);
  const lastParameter = segments.findLastIndex((segment) => PARAMETER_PATTERN.test(segment));
  const tail = segments.slice(lastParameter + 1);
  // A collection below a resource (its `GET` lists) has that resource as its parent.
  const isSubCollection =
    lastParameter >= 0 &&
    tail.length > 0 &&
    tail[0] !== "relationships" &&
    input.read !== undefined &&
    readsList(input.read, components) === true;
  segments.forEach((segment, index) => {
    const name = PARAMETER_PATTERN.exec(segment)?.[1];
    if (name === undefined) return;
    const collection = segments[index - 1] ?? "";
    const expected = index === lastParameter && !isSubCollection ? "id" : `${singularCamelOf(collection)}Id`;
    if (name !== expected)
      problems.push(
        `names the parameter after ${collection} {${name}}, not {${expected}} (policy 08 § 8.6 (4)).`,
      );
  });
  const types = [...new Set(typesOf(operation, components))];
  const collection = shape === "command" || tail.length === 0 ? segments[lastParameter - 1] : tail.at(-1);
  const addressesCollection =
    tail.length === 0 || isSubCollection || (lastParameter < 0 && (shape === "list" || shape === "create"));
  if (
    addressesCollection &&
    collection !== undefined &&
    types.length === 1 &&
    shape !== "command" &&
    collection !== types[0]
  ) {
    problems.push(`addresses the collection ${collection} of the type ${types[0]} (policy 08 § 8.6 (1)).`);
  }
  problems.push(...findOperationIdProblems(operation.operationId, shape, tail));
  return problems;
}

/** The problems of the `operationId` with its verb (policy 08 § 8.5 (1)). */
function findOperationIdProblems(
  operationId: string | undefined,
  shape: Shape,
  tail: readonly string[],
): string[] {
  if (operationId === undefined) return [];
  const verb =
    shape === "command"
      ? (tail.at(-1) ?? "")
          .split("-")
          .map((word, index) => (index === 0 ? word : pascalOf(word)))
          .join("")
      : shape;
  if (operationId.startsWith(verb) && RESOURCE_PATTERN.test(operationId.slice(verb.length))) return [];
  return [`has the operationId ${operationId}, not ${verb}<Resource> (policy 08 § 8.5 (1)).`];
}
