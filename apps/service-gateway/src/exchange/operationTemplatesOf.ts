import { z } from "zod";
import type { IOperationCredential } from "./interfaces/IOperationCredential.ts";
import type { IOperationHost } from "./interfaces/IOperationHost.ts";
import type { IOperationTemplate } from "./interfaces/IOperationTemplate.ts";

/** The `servers` of an OpenAPI document or operation. */
const serversSchema = z.array(z.looseObject({ url: z.string() })).optional();

/** The `responses` of an operation, or of the components: each one itself or a `$ref` to a component. */
const responsesSchema = z
  .record(
    z.string(),
    z.looseObject({ $ref: z.string().optional(), content: z.record(z.string(), z.unknown()).optional() }),
  )
  .optional();

/** The media type of the errors of the OAuth and OpenID Connect endpoints; every other error is JSON:API. */
const OAUTH_ERROR_TYPE = "application/json";

/** The prefix of a `$ref` to a response of the components. */
const RESPONSE_REF = "#/components/responses/";

/** The parts of an OpenAPI document the gateway reads. */
const documentSchema = z.looseObject({
  servers: serversSchema,
  components: z.looseObject({ responses: responsesSchema }).optional(),
  paths: z.record(
    z.string(),
    z.record(
      z.string(),
      z.looseObject({
        servers: serversSchema,
        security: z.array(z.record(z.string(), z.unknown())).optional(),
        "x-fundus-credential": z.string().optional(),
        "x-fundus-permission": z.string().optional(),
        responses: responsesSchema,
      }),
    ),
  ),
});

/** A server variable that names a kind of address: `https://{tenantHost}`. */
const HOST_VARIABLE = /\{(tenantHost|operatorHost)\}/gu;

/**
 * The paths of the platform's OpenAPI document, the most specific first, and
 * for each operation what the gateway does with its credential
 * (`credentialOf`), the kinds of address it is served on (its `servers`,
 * else those of the document) and whether its errors are OAuth errors.
 *
 * @param document - The parsed JSON of the OpenAPI document; one of another shape throws a `ZodError`.
 * @returns The path templates with their operations by lower-case method.
 */
export function operationTemplatesOf(document: unknown): readonly IOperationTemplate[] {
  const { servers, components, paths } = documentSchema.parse(document);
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
          const hasOAuthErrors = hasOAuthErrorsOf(operation.responses, components?.responses);
          return [method, { credential: credentialOf(operation, schemes), hosts, hasOAuthErrors }] as const;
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

/**
 * Whether an operation answers its errors as OAuth errors: an error
 * response of it (`4xx`, `5xx`), itself or the component it refers to, is
 * `application/json`.
 */
function hasOAuthErrorsOf(
  responses: z.infer<typeof responsesSchema>,
  components: z.infer<typeof responsesSchema>,
): boolean {
  return Object.entries(responses ?? {}).some(([status, response]) => {
    if (!/^[45]/u.test(status)) return false;
    const resolved = response.$ref?.startsWith(RESPONSE_REF)
      ? components?.[response.$ref.slice(RESPONSE_REF.length)]
      : response;
    return resolved?.content?.[OAUTH_ERROR_TYPE] !== undefined;
  });
}
