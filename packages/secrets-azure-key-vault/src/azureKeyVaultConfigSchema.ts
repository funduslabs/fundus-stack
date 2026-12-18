import { durationSchema } from "@fundusstack/config";
import { z } from "zod";
import { azureClouds } from "./azureClouds.ts";
import type { AzureKeyVaultConfig } from "./interfaces/AzureKeyVaultConfig.ts";

/** Hosts plain HTTP is allowed to: a local identity endpoint or a test stub on the same machine. */
const LOOPBACK_HOSTS: readonly string[] = ["localhost", "127.0.0.1", "[::1]"] as const;

/**
 * Link-local IPv4 addresses: the instance metadata service (169.254.169.254)
 * and the App Service identity endpoint are reached over plain HTTP there.
 */
const LINK_LOCAL_PATTERN = /^169\.254\.(?:25[0-5]|2[0-4]\d|1?\d?\d)\.(?:25[0-5]|2[0-4]\d|1?\d?\d)$/;

/** The managed identity token endpoint of the instance metadata service. */
const IMDS_ENDPOINT = "http://169.254.169.254/metadata/identity/oauth2/token";

/** Where the AKS workload identity webhook mounts the federated token. */
const FEDERATED_TOKEN_FILE = "/var/run/secrets/azure/tokens/azure-identity-token";

/** A vault name as `azkv://` references allow it: 3–24 characters, no `--`. */
const VAULT_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9-]{1,22}[A-Za-z0-9]$/;

/** A secret prefix: letters, digits and `-`, ending in `-`; `{tenantId}` only as `{tenantId}--`. */
const SECRET_PREFIX_PATTERN = /^(?:[A-Za-z0-9-]|\{tenantId\}--)+$/;

/** An Entra tenant id (a GUID) or one of its domain names. */
const ENTRA_TENANT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9.-]*$/;

/** The longest timer Node.js accepts, in milliseconds (about 24.8 days). */
const MAX_TIMER = 2_147_483_647;

/** A non-empty value, such as a credential given by reference. */
const valueSchema = z.string().min(1);

/** An Entra tenant id. */
const entraTenantSchema = z.string().regex(ENTRA_TENANT_PATTERN, "A tenant id (GUID) or domain name");

/** A client id: a GUID. */
const clientIdSchema = z.string().regex(/^[A-Za-z0-9-]+$/, "A client id (GUID)");

/** Whether plain HTTP may go to a host: loopback only. */
const isLoopback = (hostname: string): boolean => LOOPBACK_HOSTS.includes(hostname);

/**
 * Private IPv4 addresses (RFC 1918), where App Service has also placed its
 * identity endpoint; allowed only together with an `identityHeader`.
 */
const PRIVATE_PATTERN =
  /^(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})$/;

/** Whether plain HTTP may go to a managed identity endpoint: loopback, link-local or private. */
const isLocalIdentityHost = (hostname: string): boolean =>
  LOOPBACK_HOSTS.includes(hostname) || LINK_LOCAL_PATTERN.test(hostname) || PRIVATE_PATTERN.test(hostname);

/** Whether an identity endpoint is plain HTTP to a private address. */
const isPlainPrivate = (endpoint: string): boolean => {
  const url = new URL(endpoint);
  return url.protocol === "http:" && PRIVATE_PATTERN.test(url.hostname);
};

/** An HTTPS URL, or plain HTTP to a host `plainAllowed` accepts, without credentials, query or fragment. */
function urlSchema(plainAllowed: (hostname: string) => boolean, plainHosts: string) {
  return z
    .url()
    .refine(
      (address) => isAllowedUrl(address, plainAllowed),
      `Use https://, or http:// only to ${plainHosts}, without credentials, query or fragment`,
    )
    .transform((address) => address.replace(/\/+$/, ""));
}

/**
 * zod schema for the Azure Key Vault provider in `fundus.config.yaml`.
 * Credentials are references (`${env:…}`, `${file:…}`), only the listed
 * vaults are read, and plain HTTP is accepted only to loopback (and to
 * link-local addresses for managed identity). The parsed value is an
 * `AzureKeyVaultConfig`.
 *
 * ```yaml
 * azureKeyVault:
 *   auth:
 *     method: workloadIdentity
 *     entraTenantId: ${env:AZURE_TENANT_ID}
 *     clientId: ${env:AZURE_CLIENT_ID}
 *   vaults:
 *     example-kv: { tenants: "*", secretPrefix: "fundus-{tenantId}--" }
 *   cacheTtl: 30s
 *   timeout: 10s
 * ```
 */
export const azureKeyVaultConfigSchema: z.ZodType<AzureKeyVaultConfig> = z
  .object({
    cloud: z.enum(["public", "usgov", "china"]).default("public"),
    authorityHost: urlSchema(isLoopback, "localhost").optional(),
    auth: z.discriminatedUnion("method", [
      z.object({
        method: z.literal("workloadIdentity"),
        entraTenantId: entraTenantSchema,
        clientId: clientIdSchema,
        tokenFile: valueSchema.default(FEDERATED_TOKEN_FILE),
      }),
      z
        .object({
          method: z.literal("managedIdentity"),
          clientId: clientIdSchema.optional(),
          endpoint: urlSchema(isLocalIdentityHost, "localhost, 169.254.0.0/16 or a private address").default(
            IMDS_ENDPOINT,
          ),
          identityHeader: valueSchema.optional(),
        })
        .refine((auth) => auth.identityHeader !== undefined || !isPlainPrivate(auth.endpoint), {
          message: "Plain HTTP to a private address only for an App Service endpoint with identityHeader",
          path: ["endpoint"],
        }),
      z.object({
        method: z.literal("clientSecret"),
        entraTenantId: entraTenantSchema,
        clientId: clientIdSchema,
        clientSecret: valueSchema,
      }),
      z.object({
        method: z.literal("clientCertificate"),
        entraTenantId: entraTenantSchema,
        clientId: clientIdSchema,
        certificate: valueSchema,
      }),
    ]),
    vaults: z
      .record(
        z
          .string()
          .regex(VAULT_NAME_PATTERN, "A vault name: 3-24 letters, digits and -")
          .refine((name) => !name.includes("--"), "No --"),
        z.object({
          url: urlSchema(isLoopback, "localhost").optional(),
          tenants: z.union([z.literal("*"), z.array(valueSchema).min(1)]),
          secretPrefix: z
            .string()
            .regex(SECRET_PREFIX_PATTERN, "Letters, digits and -, {tenantId} only as {tenantId}--")
            .refine((prefix) => prefix.endsWith("-"), "Ends in -")
            .optional(),
        }),
      )
      .refine((vaults) => Object.keys(vaults).length > 0, "At least one vault")
      .refine(
        (vaults) =>
          new Set(Object.keys(vaults).map((name) => name.toLowerCase())).size === Object.keys(vaults).length,
        "Vault names are case-insensitive; list each once",
      ),
    cacheTtl: durationSchema.refine((ms) => ms <= MAX_TIMER, "At most 24d").default(30_000),
    timeout: durationSchema.refine((ms) => ms > 0 && ms <= MAX_TIMER, "Between 1ms and 24d").default(10_000),
  })
  .transform(({ cloud, authorityHost, auth, vaults, cacheTtl, timeout }) => ({
    cloud,
    authorityHost: authorityHost ?? azureClouds[cloud].authorityHost,
    auth,
    vaults: Object.fromEntries(
      Object.entries(vaults).map(([name, vault]) => [
        name.toLowerCase(),
        {
          url: vault.url ?? `https://${name.toLowerCase()}.${azureClouds[cloud].vaultSuffix}`,
          tenants: vault.tenants,
          secretPrefix: vault.secretPrefix,
        },
      ]),
    ),
    cacheTtl,
    timeout,
  }));

/** Whether the provider may send a token or credential to this URL. */
function isAllowedUrl(address: string, plainAllowed: (hostname: string) => boolean): boolean {
  const url = new URL(address);
  if (url.username !== "" || url.password !== "" || address.includes("?") || address.includes("#"))
    return false;
  return url.protocol === "https:" || (url.protocol === "http:" && plainAllowed(url.hostname));
}
