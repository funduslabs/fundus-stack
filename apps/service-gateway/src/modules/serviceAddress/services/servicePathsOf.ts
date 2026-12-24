import { z } from "zod";
import type { IServicePath } from "../interfaces/IServicePath.ts";
import { serviceDocumentSchema } from "../schemas/serviceDocumentSchema.ts";

/** The members of a path item that are operations. */
const METHODS = ["get", "head", "post", "put", "patch", "delete", "options", "trace"] as const;

/** The server variable that names the public address of a service: `https://{serviceAddress}`. */
const ADDRESS_VARIABLE = "{serviceAddress}";

/** A path that names its service literally. */
const SERVICE_PATH = /^\/api\/[a-z][a-z0-9-]*\//u;

/** A segment that is one parameter: `{id}`. */
const PARAMETER = /^\{[^{}]+\}$/u;

/** The `servers` of a document, a path item or an operation. */
const serversSchema = z.array(z.looseObject({ url: z.string() }));

/** The parts of an operation that decide whether the address serves it. */
const operationSchema = z.looseObject({
  servers: z.unknown().optional(),
  "x-fundus-permission": z.literal("public"),
});

/**
 * The paths of a service (`/api/<slug>/…`) of an OpenAPI document, with
 * the operations its public address serves: those whose `x-fundus-permission`
 * is `public` and whose `servers`, else those of the path or the document,
 * name `{serviceAddress}`. So an operation declared `public` for the inside of
 * the installation, or by mistake, is not on the internet by that alone.
 * Whatever the gateway cannot read is not served.
 *
 * @param document - The parsed JSON of the document; one without `paths` throws a `ZodError`.
 * @returns The paths with every operation, served or not.
 */
export function servicePathsOf(document: unknown): readonly IServicePath[] {
  const { servers, paths } = serviceDocumentSchema.parse(document);
  return Object.entries(paths)
    .filter(([path]) => SERVICE_PATH.test(path))
    .map(([path, item]) => ({
      segments: path.split("/").map((segment) => (PARAMETER.test(segment) ? undefined : segment)),
      operations: new Map(
        METHODS.filter((method) => item[method] !== undefined).map((method) => {
          const operation = operationSchema.safeParse(item[method]);
          const isServed =
            operation.success && namesAddress(operation.data.servers ?? item["servers"] ?? servers);
          return [method, isServed] as const;
        }),
      ),
    }));
}

/** Whether one of the `servers` is the public address of the service. */
function namesAddress(servers: unknown): boolean {
  const parsed = serversSchema.safeParse(servers);
  return parsed.success && parsed.data.some(({ url }) => url.includes(ADDRESS_VARIABLE));
}
