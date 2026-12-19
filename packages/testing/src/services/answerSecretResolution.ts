import { attemptSync } from "@fundusstack/core";
import { decodeJwt } from "jose";
import type { IFakeSecretResolution } from "../interfaces/IFakeSecretResolution.ts";
import type { ISecretResolutionAnswer } from "../interfaces/ISecretResolutionAnswer.ts";

/**
 * The answer to `POST /secret-resolutions`, as the contract of the secret
 * provider describes it. The tenant is the claim `tenantId` of the bearer
 * token; the signature is not verified.
 *
 * @param authorization - The `Authorization` header of the request, if any.
 * @param text - The raw request body, which names the secret reference.
 * @param secrets - The stored secrets, keyed by the JSON of `[tenantId, reference]`.
 * @param recordResolution - Called with every authenticated, well-formed request, before the lookup.
 * @returns The status and body: `200` with the secret, or `401`, `400` or `404` with an error document.
 */
export function answerSecretResolution(
  authorization: string | undefined,
  text: string,
  secrets: ReadonlyMap<string, string>,
  recordResolution: (resolution: IFakeSecretResolution) => void,
): ISecretResolutionAnswer {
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

function tenantOf(authorization: string | undefined): string | undefined {
  if (authorization?.startsWith("Bearer ") !== true) return undefined;
  const claims = attemptSync(() => decodeJwt(authorization.slice("Bearer ".length)));
  const tenantId = claims.isOk ? claims.value["tenantId"] : undefined;
  return typeof tenantId === "string" && tenantId !== "" ? tenantId : undefined;
}

function referenceOf(text: string): string | undefined {
  const parsed = attemptSync(
    () => JSON.parse(text) as { data?: { type?: unknown; attributes?: { reference?: unknown } } } | null,
  );
  const data = parsed.isOk ? parsed.value?.data : undefined;
  const reference = data?.attributes?.reference;
  if (data?.type !== "secret-resolutions" || typeof reference !== "string") return undefined;
  return reference.startsWith("vault://") ? reference : undefined;
}
