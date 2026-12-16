import { z } from "zod";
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
      }),
    ),
  ),
});

/**
 * The paths of the platform's OpenAPI document, the most specific first. An
 * operation takes the gateway's JWT when it accepts a session cookie, an
 * opaque token and a JWT alike and does not declare
 * `x-fundus-credential: forwarded`, which marks the operations that need the
 * session itself and so receive the request unchanged.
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
          const takes =
            operation["x-fundus-credential"] !== "forwarded" &&
            EXCHANGEABLE_SCHEMES.every((scheme) => schemes.has(scheme));
          return [method, takes] as const;
        }),
      ),
    }))
    .toSorted((left, right) => parametersOf(left.segments) - parametersOf(right.segments));
}

/** How many segments of a template are parameters. */
function parametersOf(segments: readonly (string | undefined)[]): number {
  return segments.filter((segment) => segment === undefined).length;
}
