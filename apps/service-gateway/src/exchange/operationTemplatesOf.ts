import { z } from "zod";
import type { OperationCredential } from "./interfaces/OperationCredential.ts";
import type { OperationTemplate } from "./interfaces/OperationTemplate.ts";

/** The schemes an operation accepts when a JWT of the gateway is as good as the credential it stands for. */
const EXCHANGEABLE_SCHEMES = ["sessionCookie", "bearerToken", "productJwt"] as const;

/** The parts of an OpenAPI document the gateway reads. */
const documentSchema = z.looseObject({
  paths: z.record(
    z.string(),
    z.record(
      z.string(),
      z.looseObject({
        security: z.array(z.record(z.string(), z.unknown())).optional(),
        "x-fundus-credential": z.string().optional(),
        "x-fundus-permission": z.string().optional(),
      }),
    ),
  ),
});

/**
 * The paths of the platform's OpenAPI document, the most specific first, and
 * what the gateway does with the credential of each operation
 * (`credentialOf`).
 */
export function operationTemplatesOf(document: unknown): readonly OperationTemplate[] {
  const { paths } = documentSchema.parse(document);
  return Object.entries(paths)
    .map(([path, operations]) => ({
      segments: path.split("/").map((segment) => (segment.startsWith("{") ? undefined : segment)),
      methods: new Map(
        Object.entries(operations).map(([method, operation]) => {
          const schemes = new Set(
            (operation.security ?? []).flatMap((alternative) => Object.keys(alternative)),
          );
          return [method, credentialOf(operation, schemes)] as const;
        }),
      ),
    }))
    .toSorted((left, right) => parametersOf(left.segments) - parametersOf(right.segments));
}

/** How many segments of a template are parameters. */
function parametersOf(segments: readonly (string | undefined)[]): number {
  return segments.filter((segment) => segment === undefined).length;
}

/**
 * `forwarded` for an operation of the authorisation server
 * (`x-fundus-credential: forwarded`, policy § 9.5 (2)), `public` for one
 * whose `x-fundus-permission` is `public`, `exchanged` for one that accepts a
 * session cookie, an opaque token and a JWT alike, `unchanged` otherwise.
 */
function credentialOf(
  operation: {
    readonly "x-fundus-credential"?: string | undefined;
    readonly "x-fundus-permission"?: string | undefined;
  },
  schemes: ReadonlySet<string>,
): OperationCredential {
  if (operation["x-fundus-credential"] === "forwarded") return "forwarded";
  if (operation["x-fundus-permission"] === "public") return "public";
  return EXCHANGEABLE_SCHEMES.every((scheme) => schemes.has(scheme)) ? "exchanged" : "unchanged";
}
