import { FundusError } from "@fundusstack/core";
import type { TokenClaims } from "../interfaces/TokenClaims.ts";

/**
 * Reads `iss` and `tenantId` from the payload of a platform JWT without
 * verifying it: the token comes from the platform (or was verified by the
 * product when it received it), and the platform verifies it on every call.
 */
export function readTokenClaims(token: string): TokenClaims {
  const payload = token.split(".")[1];
  const claims = payload === undefined ? undefined : parsePayload(payload);
  if (typeof claims?.iss !== "string" || typeof claims.tenantId !== "string") {
    throw new FundusError(
      "unauthenticated",
      "The credential is not a platform JWT with `iss` and `tenantId`.",
    );
  }
  return { iss: claims.iss, tenantId: claims.tenantId };
}

/** Decodes a base64url JWT payload; `undefined` when it is not a JSON object. */
function parsePayload(payload: string): Partial<Record<string, unknown>> | undefined {
  try {
    const binary = atob(payload.replaceAll("-", "+").replaceAll("_", "/"));
    const parsed: unknown = JSON.parse(
      new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))),
    );
    return typeof parsed === "object" && parsed !== null
      ? (parsed as Partial<Record<string, unknown>>)
      : undefined;
  } catch {
    return undefined;
  }
}
