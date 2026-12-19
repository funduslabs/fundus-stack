import { z } from "zod";
import type { IOperationCredential } from "./interfaces/IOperationCredential.ts";
import type { IOperationHost } from "./interfaces/IOperationHost.ts";
import type { IOperationTemplate } from "./interfaces/IOperationTemplate.ts";

/** The `servers` of an OpenAPI document or operation. */
const serversSchema = z.array(z.looseObject({ url: z.string() })).optional();

/** The parts of an OpenAPI document the gateway reads. */
const documentSchema = z.looseObject({
  servers: serversSchema,
  paths: z.record(
    z.string(),
    z.record(
      z.string(),
      z.looseObject({
        servers: serversSchema,
        security: z.array(z.record(z.string(), z.unknown())).optional(),
        "x-fundus-credential": z.string().optional(),
        "x-fundus-permission": z.string().optional(),
      }),
    ),
  ),
});

/** A server variable that names a kind of address: `https://{tenantHost}`. */
const HOST_VARIABLE = /\{(tenantHost|operatorHost)\}/gu;

/**
 * The paths of the platform's OpenAPI document, the most specific first, and
 * for each operation what the gateway does with its credential
 * (`credentialOf`) and the kinds of address it is served on (its `servers`,
 * else those of the document).
 *
 * @param document - The parsed JSON of the OpenAPI document; one of another shape throws a `ZodError`.
 * @returns The path templates with their operations by lower-case method.
 */
export function operationTemplatesOf(document: unknown): readonly IOperationTemplate[] {
  const { servers, paths } = documentSchema.parse(document);
  const documentHosts = hostsOf(servers);
  return Object.entries(paths)
    .map(([path, operations]) => ({
      segments: path.split("/").map((segment) => (segment.startsWith("{") ? undefined : segment)),
      methods: new Map(
        Object.entries(operations).map(([method, operation]) => {
          const schemes = new Set(
            (operation.security ?? []).flatMap((alternative) => Object.keys(alternative)),
          );
          const hosts = operation.servers === undefined ? documentHosts : hostsOf(operation.servers);
          return [method, { credential: credentialOf(operation, schemes), hosts }] as const;
        }),
      ),
    }))
    .toSorted((left, right) => parametersOf(left.segments) - parametersOf(right.segments));
}

/** The kinds of address that `servers` name. */
function hostsOf(servers: readonly { readonly url: string }[] | undefined): ReadonlySet<IOperationHost> {
  return new Set(
    (servers ?? []).flatMap((server) =>
      [...server.url.matchAll(HOST_VARIABLE)].map((match): IOperationHost =>
        match[1] === "operatorHost" ? "operatorHost" : "tenantHost",
      ),
    ),
  );
}

/** How many segments of a template are parameters. */
function parametersOf(segments: readonly (string | undefined)[]): number {
  return segments.filter((segment) => segment === undefined).length;
}

/**
 * `forwarded` for an operation of the authorisation server
 * (`x-fundus-credential: forwarded`, policy § 9.5 (2)), `public` for one
 * whose `x-fundus-permission` is `public`, `exchanged` for one that takes a
 * JWT (`productJwt`), `unchanged` otherwise.
 */
function credentialOf(
  operation: {
    readonly "x-fundus-credential"?: string | undefined;
    readonly "x-fundus-permission"?: string | undefined;
  },
  schemes: ReadonlySet<string>,
): IOperationCredential {
  if (operation["x-fundus-credential"] === "forwarded") return "forwarded";
  if (operation["x-fundus-permission"] === "public") return "public";
  return schemes.has("productJwt") ? "exchanged" : "unchanged";
}
