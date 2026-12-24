import { z } from "zod";
import type { IServicePath } from "../interfaces/IServicePath.ts";
import type { IServicePathSegment } from "../interfaces/IServicePathSegment.ts";
import { serviceDocumentSchema } from "../schemas/serviceDocumentSchema.ts";

/** The members of a path item that are operations. */
const METHODS = ["get", "head", "post", "put", "patch", "delete", "options", "trace"] as const;

/** The server variable that names the public address of a service: `https://{serviceAddress}`. */
const ADDRESS_VARIABLE = "{serviceAddress}";

/** A path that names its service literally. */
const SERVICE_PATH = /^\/api\/[a-z][a-z0-9-]*\//u;

/** A segment that is one parameter: `{id}`. */
const PARAMETER = /^\{[^{}]+\}$/u;

/** The `servers` of a path item or an operation. */
const serversSchema = z.array(z.looseObject({ url: z.string() }));

/** The parts of an operation that decide whether the address serves it. */
const operationSchema = z.looseObject({
  servers: z.unknown().optional(),
  "x-fundus-permission": z.literal("public"),
});

/**
 * The paths of a service (`/api/<slug>/…`) of an OpenAPI document, with
 * the operations its public address serves: those whose `x-fundus-permission`
 * is `public` and whose own `servers`, or those of their path, name
 * `{serviceAddress}`. The `servers` of the document do not count, so a new
 * operation is on the internet only when it says so itself. Whatever the
 * gateway cannot read is not served, and neither is an operation whose path
 * has a parameter in a part of a segment (`{id}:cancel`).
 *
 * @param document - The parsed JSON of the document; one without `paths` throws a `ZodError`.
 * @returns The paths with every operation, served or not.
 */
export function servicePathsOf(document: unknown): readonly IServicePath[] {
  return Object.entries(serviceDocumentSchema.parse(document).paths)
    .filter(([path]) => SERVICE_PATH.test(path))
    .map(([path, item]) => {
      const segments = path.split("/").map(segmentOf);
      const isPartial = segments.some(({ kind }) => kind === "partial");
      const methods = METHODS.filter((method) => item[method] !== undefined);
      const operations = new Map(
        methods.map((method) => [method, !isPartial && isServed(item[method], item["servers"])] as const),
      );
      return { segments, operations };
    });
}

/** A segment of a path template: a text, a parameter, or a text with parameters in it. */
function segmentOf(text: string): IServicePathSegment {
  if (!text.includes("{")) return { kind: "literal", prefix: text, suffix: "" };
  if (PARAMETER.test(text)) return { kind: "parameter", prefix: "", suffix: "" };
  const end = text.lastIndexOf("}");
  return {
    kind: "partial",
    prefix: text.slice(0, text.indexOf("{")),
    suffix: end === -1 ? "" : text.slice(end + 1),
  };
}

/** Whether an operation is public and its own `servers`, else those of its path, name the public address. */
function isServed(operation: unknown, pathServers: unknown): boolean {
  const parsed = operationSchema.safeParse(operation);
  if (!parsed.success) return false;
  const servers = serversSchema.safeParse(parsed.data.servers ?? pathServers);
  return servers.success && servers.data.some(({ url }) => url.includes(ADDRESS_VARIABLE));
}
