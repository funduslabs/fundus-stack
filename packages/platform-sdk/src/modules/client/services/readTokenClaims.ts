import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { attemptSync } from "../../core/services/attemptSync.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";
import type { ITokenClaims } from "../interfaces/ITokenClaims.ts";

/**
 * Reads `iss` and `tenantId` from the payload of a platform JWT without
 * verifying it: the token comes from the platform (or was verified by the
 * product when it received it), and the platform verifies it on every call.
 *
 * @param token - The platform JWT in its compact form.
 * @returns The issuer and tenant id, or `unauthenticated` when the payload lacks either.
 */
export function readTokenClaims(token: string): IResult<ITokenClaims, IApiError> {
  const payload = token.split(".")[1];
  const claims = payload === undefined ? undefined : parsePayload(payload);
  if (typeof claims?.iss !== "string" || typeof claims.tenantId !== "string") {
    return err(
      platformError("unauthenticated", "The credential is not a platform JWT with `iss` and `tenantId`."),
    );
  }
  return ok({ iss: claims.iss, tenantId: claims.tenantId });
}

/** Decodes a base64url JWT payload; `undefined` when it is not a JSON object. */
function parsePayload(payload: string): Partial<Record<string, unknown>> | undefined {
  const parsed = attemptSync((): unknown => {
    const binary = atob(payload.replaceAll("-", "+").replaceAll("_", "/"));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))));
  });
  return parsed.isOk && typeof parsed.value === "object" && parsed.value !== null ? parsed.value : undefined;
}
