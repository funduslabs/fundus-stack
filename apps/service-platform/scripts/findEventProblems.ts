/** `x-fundus-protocol` of the operation that receives the events the platform delivers. */
const STANDARD_WEBHOOKS = "https://www.standardwebhooks.com/";

/** `x-fundus-protocol` of a Model Context Protocol endpoint. */
const MODEL_CONTEXT_PROTOCOL = "https://modelcontextprotocol.io/specification";

/** The parts of an operation that say what it publishes, consumes and exposes. */
export interface EventsOfOperation {
  /** The protocol the operation implements instead of JSON:API. */
  "x-fundus-protocol"?: string;
  /** The event types the operation publishes. */
  "x-fundus-events"?: unknown;
  /** The event types the receiver of the platform's events consumes. */
  "x-fundus-consumes"?: unknown;
  /** The tools of an MCP endpoint. */
  "x-fundus-mcp-tools"?: unknown;
}

/** Whether a value is a list of strings. */
function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/**
 * The problems with what a document declares about events and MCP tools
 * (policy 08 § 8.5 (5), (6) and its last paragraph): a root
 * `x-fundus-events` that is missing or lacks a type an operation publishes,
 * and `x-fundus-consumes` or `x-fundus-mcp-tools` missing on the operation
 * of its protocol or set on another one. `operations` are named
 * `<METHOD> <path>`.
 */
export function findEventProblems(
  rootEvents: unknown,
  operations: ReadonlyMap<string, EventsOfOperation>,
): string[] {
  if (!isStringList(rootEvents)) return ["The document has no x-fundus-events list at its root."];
  const published = new Set(rootEvents);
  const problems: string[] = [];
  for (const [name, operation] of operations) {
    const events = operation["x-fundus-events"];
    for (const type of isStringList(events) ? events : []) {
      if (!published.has(type))
        problems.push(`${name} publishes ${type}, which the root x-fundus-events lacks.`);
    }
    const protocol = operation["x-fundus-protocol"];
    for (const [member, owner] of [
      ["x-fundus-consumes", STANDARD_WEBHOOKS],
      ["x-fundus-mcp-tools", MODEL_CONTEXT_PROTOCOL],
    ] as const) {
      const value = operation[member];
      if (protocol === owner && !isStringList(value)) problems.push(`${name} has no ${member} list.`);
      if (protocol !== owner && value !== undefined) problems.push(`${name} must not declare ${member}.`);
    }
  }
  return problems;
}
