import { attempt, err, type IError, type IResult, ok } from "@fundusstack/core";
import { z } from "zod";
import { formatSecretReference } from "../../../services/formatSecretReference.ts";
import type { IResolvedSecret } from "../../../interfaces/IResolvedSecret.ts";
import type { ISecretReference } from "../../../interfaces/ISecretReference.ts";
import type { ISecretResolver } from "../../../interfaces/ISecretResolver.ts";
import { parseSecretReference } from "../../../services/parseSecretReference.ts";
import { SECRET_PROVIDER_AUDIENCE } from "../constants/SECRET_PROVIDER_AUDIENCE.ts";
import type { ISecretProviderClientConfig } from "../interfaces/ISecretProviderClientConfig.ts";
import type { ISecretProviderRequest } from "../interfaces/ISecretProviderRequest.ts";
import { secretProviderAddressOf } from "./secretProviderAddressOf.ts";
import { secretProviderErrorOf } from "../errors/secretProviderErrorOf.ts";

const TIMEOUT_MS = 10_000;
const MEDIA_TYPE = "application/vnd.api+json";
const answerSchema = z.object({ meta: z.object({ secret: z.string().min(1) }) });

/**
 * The client of the secret provider contract
 * (`openapi/secretProvider.v1.json`): a `vault://` reference goes in, the
 * secret comes out. It asks the provider on every call and never logs,
 * caches or stores the secret. Errors: `secret_provider_missing` without a
 * configured address, `invalid_secret_reference`, `secret_not_found`,
 * `secret_provider_auth_failed`, `secret_provider_rejected` and
 * `secret_provider_unavailable`.
 *
 * ```ts
 * const resolver = createSecretProviderClient({
 *   address: config.secretProvider?.address,
 *   token: ({ tenantId, audience }) => serviceCredentials.forTenant(tenantId, { audience }).credential(),
 * });
 * const { value } = await resolver.resolve("vault://kv/jira#token", { tenantId });
 * ```
 *
 * In an installation with mutual TLS, pass `fetch: createMtlsFetch(identity).fetch`
 * of `@fundusstack/mtls`, so the request presents the service's client certificate.
 *
 * @param config - The provider's address, if any, the token the client authenticates with, for the audience `secret-provider`, and the `fetch` to send with.
 * @returns The resolver, or `invalid_config` for an unusable address.
 */
export function createSecretProviderClient(
  config: ISecretProviderClientConfig,
): IResult<ISecretResolver, IError<"invalid_config">> {
  const address = config.address === undefined ? undefined : secretProviderAddressOf(config.address);
  if (address !== undefined && !address.isOk) return address;
  const url = address?.value;
  return ok({
    resolve: async (input, context) => {
      if (url === undefined)
        return err({ code: "secret_provider_missing", detail: "No secret provider is configured." });
      const reference = referenceTextOf(input);
      if (!reference.isOk) return reference;
      const response = await requestOf({ url, reference: reference.value, config, context });
      if (!response.isOk) return response;
      if (response.value.status !== 200) return err(await secretProviderErrorOf(response.value));
      return secretOf(response.value);
    },
  });
}

/** The text of a `vault://` reference; anything else is never sent. */
function referenceTextOf(
  input: ISecretReference | string,
): IResult<string, IError<"invalid_secret_reference">> {
  const text = typeof input === "string" ? input : formatSecretReference(input);
  if (parseSecretReference(text) === undefined) {
    return err({ code: "invalid_secret_reference", detail: "The secret reference is malformed." });
  }
  return ok(text);
}

/** Sends the request; a failed connection or a timeout is `secret_provider_unavailable`. */
async function requestOf({
  url,
  reference,
  config,
  context,
}: ISecretProviderRequest): Promise<IResult<Response, IError<"secret_provider_unavailable">>> {
  const timeout = AbortSignal.timeout(config.timeout ?? TIMEOUT_MS);
  const response = await attempt(async () => {
    const token = await config.token({ ...context, audience: SECRET_PROVIDER_AUDIENCE });
    const send = config.fetch ?? fetch;
    return send(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, accept: MEDIA_TYPE, "content-type": MEDIA_TYPE },
      body: JSON.stringify({ data: { type: "secret-resolutions", attributes: { reference } } }),
      redirect: "manual",
      signal: context.signal === undefined ? timeout : AbortSignal.any([context.signal, timeout]),
    });
  });
  if (response.isOk) return response;
  return err({
    code: "secret_provider_unavailable",
    detail: timeout.aborted
      ? "The secret provider did not answer in time."
      : "The secret provider could not be reached.",
    cause: response.error,
  });
}

/** `meta.secret` of an answer. A parse error is dropped, as it quotes the body. */
async function secretOf(
  response: Response,
): Promise<IResult<IResolvedSecret, IError<"secret_provider_rejected">>> {
  const body = await attempt((): Promise<unknown> => response.json());
  const answer = answerSchema.safeParse(body.isOk ? body.value : undefined);
  if (!answer.success) {
    return err({
      code: "secret_provider_rejected",
      detail: "The secret provider answered without a secret.",
    });
  }
  return ok({ value: answer.data.meta.secret });
}
