import { durationSchema } from "@fundusstack/config";
import { z } from "zod";
import type { VaultConfig } from "./interfaces/VaultConfig.ts";
import { isVaultSegment } from "./isVaultSegment.ts";

/** Hosts plain HTTP is allowed to, for a Vault agent or a dev server on the same machine. */
const LOOPBACK_HOSTS: readonly string[] = ["localhost", "127.0.0.1", "[::1]"] as const;

/** A path prefix: segments ending in `/`, where `{tenantId}` stands for the tenant. */
const PATH_PREFIX_PATTERN = /^(?:(?:[A-Za-z0-9_.~@+=-]|\{tenantId\})+\/)+$/;

/** The longest timer Node.js accepts, in milliseconds (about 24.8 days). */
const MAX_TIMER = 2_147_483_647;

/** Where Kubernetes mounts the pod's service account token. */
const SERVICE_ACCOUNT_TOKEN_FILE = "/var/run/secrets/kubernetes.io/serviceaccount/token";

/** A mount name or a path segment as `vault://` references allow it. */
const segmentSchema = z
  .string()
  .refine(isVaultSegment, "Letters, digits and _ . ~ @ + = - only, not . or ..");

/** A non-empty value, such as a credential given by reference. */
const valueSchema = z.string().min(1);

/**
 * zod schema for one Vault in `fundus.config.yaml`. Credentials are
 * references (`${env:…}`, `${file:…}`), only the listed mounts are read,
 * and plain HTTP is accepted only to loopback. The parsed value is a
 * `VaultConfig`.
 *
 * ```yaml
 * vault:
 *   address: https://vault.example.com:8200
 *   auth:
 *     method: approle
 *     roleId: ${env:VAULT_ROLE_ID}
 *     secretId: ${file:/run/secrets/vault-secret-id}
 *   tenants: "*"
 *   mounts:
 *     secret: { kind: kv, pathPrefix: "fundus/{tenantId}/" }
 *     database: { kind: dynamic }
 *   cacheTtl: 30s
 *   timeout: 10s
 *   maxLeases: 10000
 * ```
 */
export const vaultConfigSchema: z.ZodType<VaultConfig> = z.object({
  address: z
    .url()
    .refine(
      isAllowedAddress,
      "Use https://, or http:// only to localhost, without credentials, query or fragment",
    )
    .transform((address) => address.replace(/\/+$/, "")),
  namespace: valueSchema.optional(),
  auth: z.discriminatedUnion("method", [
    z.object({ method: z.literal("token"), token: valueSchema }),
    z.object({
      method: z.literal("approle"),
      mount: segmentSchema.default("approle"),
      roleId: valueSchema,
      secretId: valueSchema,
    }),
    z.object({
      method: z.literal("kubernetes"),
      mount: segmentSchema.default("kubernetes"),
      role: valueSchema,
      jwtFile: valueSchema.default(SERVICE_ACCOUNT_TOKEN_FILE),
    }),
  ]),
  tenants: z.union([z.literal("*"), z.array(valueSchema).min(1)]),
  mounts: z
    .record(
      segmentSchema,
      z.object({
        kind: z.enum(["kv", "dynamic"]),
        pathPrefix: z
          .string()
          .regex(PATH_PREFIX_PATTERN, "Path segments ending in /, e.g. fundus/{tenantId}/")
          .refine(
            (prefix) => prefix.split("/").every((segment) => segment !== "." && segment !== ".."),
            "No . or .. segments",
          )
          .optional(),
      }),
    )
    .refine((mounts) => Object.keys(mounts).length > 0, "At least one mount"),
  cacheTtl: durationSchema.refine((ms) => ms <= MAX_TIMER, "At most 24d").default(30_000),
  timeout: durationSchema.refine((ms) => ms > 0 && ms <= MAX_TIMER, "Between 1ms and 24d").default(10_000),
  maxLeases: z.number().int().positive().default(10_000),
});

/** Whether Vault may be reached at this address. */
function isAllowedAddress(address: string): boolean {
  const url = new URL(address);
  if (url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") return false;
  return url.protocol === "https:" || (url.protocol === "http:" && LOOPBACK_HOSTS.includes(url.hostname));
}
