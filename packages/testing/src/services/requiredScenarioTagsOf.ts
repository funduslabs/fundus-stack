/** The HTTP methods of an OpenAPI path item. */
const METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"] as const;

/**
 * The values of `x-fundus-protocol` of policy 08 § 8.3 (2) other than the
 * last row: an operation with any other value receives the webhooks of a
 * third party, whose documentation it names.
 */
const KNOWN_PROTOCOLS = [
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
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Readonly<Record<string, unknown>>)
    : undefined;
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
  const tags = new Set<string>();
  for (const document of documents) {
    const root = recordOf(document) ?? {};
    for (const name of [...namesOf(root["x-fundus-events"]), ...namesOf(root["x-fundus-consumes"])])
      tags.add(`@event:${name}`);
    for (const tool of namesOf(root["x-fundus-mcp-tools"])) tags.add(`@mcp:${tool}`);
    for (const item of Object.values(recordOf(root["paths"]) ?? {})) {
      for (const method of METHODS) {
        const operation = recordOf(recordOf(item)?.[method]);
        const operationId = operation?.["operationId"];
        if (operation === undefined || typeof operationId !== "string") continue;
        for (const status of Object.keys(recordOf(operation["responses"]) ?? {}))
          if (/^\d{3}$/u.test(status)) tags.add(`@operation:${operationId}:${status}`);
        for (const tool of namesOf(operation["x-fundus-mcp-tools"])) tags.add(`@mcp:${tool}`);
        const protocol = operation["x-fundus-protocol"];
        if (typeof protocol === "string" && !(KNOWN_PROTOCOLS as readonly string[]).includes(protocol))
          tags.add(`@webhook:${operationId}`);
      }
    }
  }
  return tags;
}
