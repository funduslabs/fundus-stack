import { z } from "zod";
import document from "@fundusstack/server-sdk/mail/mailService.v1.json" with { type: "json" };

/** A node of the OpenAPI document. */
type Node = unknown;

/** The node a local `$ref` such as `#/components/schemas/Mail` points to. */
function lookup(reference: string): Node {
  return reference
    .slice(2)
    .split("/")
    .reduce<Node>((node, key) => (node as Record<string, Node>)[key], document);
}

/** A copy of a node with every `$ref` replaced by what it points to; members next to a `$ref` are kept. */
function inlined(node: Node): Node {
  if (Array.isArray(node)) return node.map(inlined);
  if (node === null || typeof node !== "object") return node;
  const { $ref: reference, ...rest } = node as Record<string, Node>;
  const members = Object.fromEntries(Object.entries(rest).map(([key, value]) => [key, inlined(value)]));
  return typeof reference === "string" ? { ...(inlined(lookup(reference)) as object), ...members } : members;
}

/** The zod schema of a JSON Schema node of the contract, with every `$ref` resolved. */
function zodOf(schema: Node): z.ZodType {
  return z.fromJSONSchema(inlined(schema) as Parameters<typeof z.fromJSONSchema>[0]);
}

/**
 * The zod schema of the JSON:API body the contract of mail services documents
 * for the answer of an operation.
 *
 * @param path - The path of the operation, such as `/status`.
 * @param method - `get` or `post`.
 * @param status - The status of the answer.
 * @returns The schema; `null` when the answer has no body; `undefined` when the contract documents no such answer.
 */
export function responseSchemaOf(path: string, method: string, status: number): z.ZodType | null | undefined {
  const operation = (document.paths as Record<string, Record<string, { responses: Record<string, Node> }>>)[
    path
  ]?.[method];
  const response = operation?.responses[String(status)];
  if (response === undefined) return undefined;
  const content = (inlined(response) as { content?: Record<string, { schema: Node }> }).content;
  const schema = content?.["application/vnd.api+json"]?.schema;
  return schema === undefined ? null : zodOf(schema);
}

/** The zod schema of the request document of `POST /mails`, as the contract documents it. */
export function mailRequestSchema(): z.ZodType {
  return zodOf({ $ref: "#/components/schemas/MailRequest" });
}
