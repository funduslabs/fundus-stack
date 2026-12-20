import { attemptSync } from "@fundusstack/core";
import { decodeJwt } from "jose";
import type { IAnswerSecretResolutionArgs } from "../interfaces/IAnswerSecretResolutionArgs.ts";
import type { ISecretResolutionAnswer } from "../interfaces/ISecretResolutionAnswer.ts";
import { fieldOf } from "./fieldOf.ts";

/** The audience of the service's JWT for the provider, `SECRET_PROVIDER_AUDIENCE` of `@fundusstack/secrets`. */
const SECRET_PROVIDER_AUDIENCE = "secret-provider";

/**
 * The answer to `POST /secret-resolutions`, as the contract of the secret
 * provider describes it. The bearer token must have the audience
 * `secret-provider`; the tenant is its claim `tenantId`. The signature is
 * not verified.
 *
 * @param input - The `Authorization` header and raw body of the request, the stored secrets keyed by the JSON of `[tenantId, reference]`, and the callback that records every authenticated, well-formed request before the lookup.
 * @returns The status and body: `200` with the secret, or `401`, `400` or `404` with an error document.
 */
export function answerSecretResolution(input: IAnswerSecretResolutionArgs): ISecretResolutionAnswer {
  const { authorization, text, secrets, recordResolution } = input;
  const tenantId = tenantOf(authorization);
  if (tenantId === undefined) return errorOf(401, "unauthenticated", "No service token of a tenant.");
  const reference = referenceOf(text);
  if (reference === undefined) {
    return errorOf(400, "invalid_secret_reference", "The secret reference is malformed.");
  }
  recordResolution({ tenantId, reference });
  const secret = secrets.get(JSON.stringify([tenantId, reference]));
  if (secret === undefined) return errorOf(404, "secret_not_found", "No secret at this reference.");
  return { status: 200, body: { meta: { secret } } };
}

/** An answer with a JSON:API error document. */
function errorOf(status: number, code: string, detail: string): ISecretResolutionAnswer {
  return { status, body: { errors: [{ status: String(status), code, title: detail, detail }] } };
}

/** The tenant of a bearer JWT for the secret provider; `undefined` for any other token. */
function tenantOf(authorization: string | undefined): string | undefined {
  if (authorization?.startsWith("Bearer ") !== true) return undefined;
  const claims = attemptSync(() => decodeJwt(authorization.slice("Bearer ".length)));
  if (!claims.isOk || claims.value.aud !== SECRET_PROVIDER_AUDIENCE) return undefined;
  const tenantId = claims.value["tenantId"];
  return typeof tenantId === "string" && tenantId !== "" ? tenantId : undefined;
}

function referenceOf(text: string): string | undefined {
  const parsed = attemptSync((): unknown => JSON.parse(text));
  const data = parsed.isOk ? fieldOf(parsed.value, "data") : undefined;
  const reference = fieldOf(fieldOf(data, "attributes"), "reference");
  if (fieldOf(data, "type") !== "secret-resolutions" || typeof reference !== "string") return undefined;
  return reference.startsWith("vault://") ? reference : undefined;
}
