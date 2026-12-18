import { FundusError } from "@fundusstack/core";
import {
  type IAzureKeyVaultSecretReference,
  formatSecretReference,
  parseSecretReference,
  type ISecretProvider,
  type ISecretResolveContext,
} from "@fundusstack/secrets";
import { z } from "zod";
import { authorizeSecret } from "./authorizeSecret.ts";
import { azureClouds } from "./azureClouds.ts";
import { createSecretCache } from "./createSecretCache.ts";
import { createTokenSource } from "./createTokenSource.ts";
import type { AzureKeyVaultConfig } from "./interfaces/AzureKeyVaultConfig.ts";
import type { AzureVaultConfig } from "./interfaces/AzureVaultConfig.ts";
import type { HttpResponse } from "./interfaces/HttpResponse.ts";
import type { KeyVaultSecret } from "./interfaces/KeyVaultSecret.ts";
import { keyVaultErrorOf } from "./keyVaultErrorOf.ts";
import { loadClientCertificate } from "./loadClientCertificate.ts";
import { sendHttpRequest } from "./sendHttpRequest.ts";

/** The Key Vault REST API version the provider speaks. */
const API_VERSION = "7.5";

/** The path of the secret id Key Vault returns: `/secrets/<name>/<version>`. */
const SECRET_ID_PATH_PATTERN = /^\/secrets\/([A-Za-z0-9-]{1,127})\/([0-9A-Fa-f]{32})$/;

/** The part of a secret read the provider uses. */
const secretResponseSchema = z.object({
  value: z.string(),
  id: z.string(),
  attributes: z.object({
    enabled: z.boolean(),
    nbf: z.number().optional(),
    exp: z.number().optional(),
  }),
  managed: z.boolean().optional(),
  kid: z.string().optional(),
});

/**
 * The `SecretProvider` for `azkv://` references against Azure Key Vault,
 * over its REST API with a Microsoft Entra token (workload identity,
 * managed identity or client credentials). The current or a pinned
 * version of a secret is kept in memory for `cacheTtl`, never past the
 * secret's expiry. Vaults, tenants and secret prefixes are checked before
 * Key Vault is called. Errors are `FundusError`s naming the reference,
 * never a value; nothing is logged.
 *
 * ```ts
 * const azureKeyVault = createAzureKeyVaultSecretProvider(config.azureKeyVault);
 * const resolver = createSecretResolver([azureKeyVault]);
 * const { value } = await resolver.resolve("azkv://example-kv/fundus-ten-a--github", { tenantId: "ten_a" });
 * ```
 */
export function createAzureKeyVaultSecretProvider(config: AzureKeyVaultConfig): ISecretProvider<"azkv"> {
  const certificate =
    config.auth.method === "clientCertificate" ? loadClientCertificate(config.auth.certificate) : undefined;
  const tokens = createTokenSource(config, certificate);
  const cache = createSecretCache(config.cacheTtl);

  /** The current token; a caller's abort stops its wait without cancelling the shared login. */
  async function tokenFor(signal: AbortSignal | undefined): Promise<string> {
    if (signal === undefined) return (await tokens.token()).token;
    signal.throwIfAborted();
    let onAbort: (() => void) | undefined;
    const aborted = new Promise<never>((_, reject) => {
      onAbort = () => reject(signal.reason);
      signal.addEventListener("abort", onAbort, { once: true });
    });
    try {
      return (await Promise.race([tokens.token(), aborted])).token;
    } finally {
      signal.removeEventListener("abort", onAbort as () => void);
    }
  }

  /** Sends a GET with the current token; on `401` gets a new token once and retries. */
  async function get(url: string, signal: AbortSignal | undefined): Promise<HttpResponse> {
    const send = (token: string) =>
      sendHttpRequest({
        url,
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        timeout: config.timeout,
        service: "Key Vault",
        signal,
      });
    const first = await tokenFor(signal);
    const response = await send(first);
    if (response.status !== 401) return response;
    tokens.discard(first);
    return send(await tokenFor(signal));
  }

  /** Reads a secret, from the cache when it is fresh. */
  async function read(
    reference: IAzureKeyVaultSecretReference,
    vault: AzureVaultConfig,
    context: ISecretResolveContext,
  ): Promise<KeyVaultSecret> {
    const subject = formatSecretReference(reference);
    const name = reference.secret.toLowerCase();
    const key = `${context.tenantId}\u0000${reference.vault.toLowerCase()}\u0000${name}\u0000${reference.version ?? ""}`;
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    const response = await get(
      `${vault.url}/secrets/${reference.secret}/${reference.version ?? ""}?api-version=${API_VERSION}`,
      context.signal,
    );
    if (response.status !== 200) throw keyVaultErrorOf(response.status, response.body, subject);
    const parsed = secretResponseSchema.safeParse(response.body);
    const id = parsed.success
      ? secretIdOf(parsed.data.id, `${reference.vault}.${azureClouds[config.cloud].vaultSuffix}`)
      : null;
    if (
      !parsed.success ||
      id === null ||
      id[1]?.toLowerCase() !== name ||
      (reference.version !== undefined && id[2]?.toLowerCase() !== reference.version)
    ) {
      throw new FundusError("secret_provider_rejected", `Key Vault answered "${subject}" unexpectedly.`, {
        status: 502,
        details: { subject },
      });
    }
    const { value, attributes, managed, kid } = parsed.data;
    if (managed === true || kid !== undefined) {
      throw new FundusError(
        "secret_forbidden",
        `"${subject}" belongs to a Key Vault certificate; only secrets are read.`,
        {
          status: 403,
          details: { subject },
        },
      );
    }
    const now = Date.now();
    const expiresAt = attributes.exp === undefined ? undefined : attributes.exp * 1000;
    if (
      !attributes.enabled ||
      (attributes.nbf !== undefined && attributes.nbf * 1000 > now) ||
      (expiresAt !== undefined && expiresAt <= now)
    ) {
      throw new FundusError("secret_inactive", `"${subject}" is disabled, expired or not yet valid.`, {
        status: 409,
        details: { subject },
      });
    }
    const secret = { value, version: (id[2] ?? "").toLowerCase(), expiresAt };
    cache.set(key, secret);
    return secret;
  }

  return {
    scheme: "azkv",

    resolve: async (input, context) => {
      context.signal?.throwIfAborted();
      const reference = parseSecretReference(formatSecretReference(input));
      if (reference?.scheme !== "azkv") {
        throw new FundusError("invalid_secret_reference", "The secret reference is malformed.", {
          status: 400,
        });
      }
      const subject = formatSecretReference(reference);
      const vault = authorizeSecret({
        config,
        tenantId: context.tenantId,
        vault: reference.vault,
        secret: reference.secret,
        subject,
      });
      const secret = await read(reference, vault, context);
      return {
        value: secret.value,
        version: secret.version,
        ...(secret.expiresAt === undefined ? {} : { expiresAt: new Date(secret.expiresAt) }),
      };
    },
  };
}

/**
 * The name and version in a secret id, when it is an id of the expected
 * vault (`https://<vault>.<suffix>/secrets/<name>/<version>`); `null` for
 * anything else, such as a secret of another vault.
 */
function secretIdOf(id: string, vaultHost: string): RegExpExecArray | null {
  const url = URL.canParse(id) ? new URL(id) : undefined;
  if (url?.protocol !== "https:" || url.host !== vaultHost.toLowerCase() || url.search !== "") return null;
  return SECRET_ID_PATH_PATTERN.exec(url.pathname);
}
