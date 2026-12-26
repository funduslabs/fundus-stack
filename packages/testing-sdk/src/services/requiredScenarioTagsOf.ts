import { isJsonObject } from "./isJsonObject.ts";

/** The HTTP methods of an OpenAPI path item. */
const METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"] as const;

/**
 * The values of `x-fundus-protocol` of policy 08 § 8.3 (2) other than the
 * last row: an operation with any other value receives the webhooks of a
 * third party, whose documentation it names.
 */
const KNOWN_PROTOCOLS: readonly string[] = [
  "https://openid.net/specs/openid-connect-discovery-1_0.html",
  "https://www.rfc-editor.org/rfc/rfc8414",
  "https://www.rfc-editor.org/rfc/rfc9728",
  "https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/",
  "https://www.rfc-editor.org/rfc/rfc7591",
  "https://www.rfc-editor.org/rfc/rfc7009",
  "https://www.rfc-editor.org/rfc/rfc7517",
  "https://openid.net/specs/openid-connect-core-1_0.html",
  "https://html.spec.whatwg.org/multipage/server-sent-events.html",
  "https://www.rfc-editor.org/rfc/rfc7644",
  "https://modelcontextprotocol.io/specification",
  "https://www.standardwebhooks.com/",
  "fundus-manifest",
  "fundus-openapi",
  "https://github.com/ndjson/ndjson-spec",
] as const;

/** A record, or `undefined` when the value is none. */
function recordOf(value: unknown): Readonly<Record<string, unknown>> | undefined {
  return isJsonObject(value) ? value : undefined;
}

/** The names of an extension that lists event types or tools: strings, or objects with a `name` or `type`. */
function namesOf(value: unknown): string[] {
  if (!Array.isArray(value)) return Object.keys(recordOf(value) ?? {});
  return value.flatMap((entry) => {
    if (typeof entry === "string") return [entry];
    const name = recordOf(entry)?.["name"] ?? recordOf(entry)?.["type"];
    return typeof name === "string" ? [name] : [];
  });
}

/**
 * The tags a service's scenarios must carry (policy 06 § 6.3 (5)), by the
 * OpenAPI documents of the service: `@operation:<operationId>:<status>` for
 * every documented status of every operation, `@event:<name>` for every
 * event type of `x-fundus-events` and `x-fundus-consumes`,
 * `@webhook:<operationId>` for every operation whose `x-fundus-protocol` is
 * the documentation of a third party's webhook, and `@mcp:<tool>` for every
 * tool of `x-fundus-mcp-tools`.
 *
 * @param documents - The parsed OpenAPI documents of the service; a value that is no object adds no tag.
 * @returns The tags at least one scenario must carry.
 */
export function requiredScenarioTagsOf(documents: readonly unknown[]): Set<string> {
  return new Set(documents.flatMap((document) => documentTagsOf(recordOf(document) ?? {})));
}

/** The tags one OpenAPI document requires, in the order of its events, tools and operations. */
function documentTagsOf(root: Readonly<Record<string, unknown>>): string[] {
  return [
    ...[...namesOf(root["x-fundus-events"]), ...namesOf(root["x-fundus-consumes"])].map(
      (name) => `@event:${name}`,
    ),
    ...namesOf(root["x-fundus-mcp-tools"]).map((tool) => `@mcp:${tool}`),
    ...Object.values(recordOf(root["paths"]) ?? {}).flatMap((item) =>
      METHODS.flatMap((method) => operationTagsOf(recordOf(recordOf(item)?.[method]))),
    ),
  ];
}

/** The tags one operation requires: its documented statuses, its tools and, for a third party's webhook, its id. */
function operationTagsOf(operation: Readonly<Record<string, unknown>> | undefined): string[] {
  const operationId = operation?.["operationId"];
  if (operation === undefined || typeof operationId !== "string") return [];
  const protocol = operation["x-fundus-protocol"];
  return [
    ...Object.keys(recordOf(operation["responses"]) ?? {})
      .filter((status) => /^\d{3}$/u.test(status))
      .map((status) => `@operation:${operationId}:${status}`),
    ...namesOf(operation["x-fundus-mcp-tools"]).map((tool) => `@mcp:${tool}`),
    ...(typeof protocol === "string" && !KNOWN_PROTOCOLS.includes(protocol)
      ? [`@webhook:${operationId}`]
      : []),
  ];
}
