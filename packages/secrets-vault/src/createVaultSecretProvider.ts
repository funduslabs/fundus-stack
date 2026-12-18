import { FundusError } from "@fundusstack/core";
import {
  formatSecretReference,
  parseSecretReference,
  type IResolvedSecret,
  type ISecretResolveContext,
  type IVaultSecretReference,
} from "@fundusstack/secrets";
import { z } from "zod";
import { authorizeLease } from "./authorizeLease.ts";
import { authorizePath } from "./authorizePath.ts";
import { createKvCache } from "./createKvCache.ts";
import { createLeaseBook } from "./createLeaseBook.ts";
import { createVaultClient } from "./createVaultClient.ts";
import { encodeVaultPath } from "./encodeVaultPath.ts";
import { fieldOf } from "./fieldOf.ts";
import type { DynamicSecret } from "./interfaces/DynamicSecret.ts";
import type { DynamicSecretPath } from "./interfaces/DynamicSecretPath.ts";
import type { KvSecret } from "./interfaces/KvSecret.ts";
import type { VaultConfig } from "./interfaces/VaultConfig.ts";
import type { VaultSecretProvider } from "./interfaces/VaultSecretProvider.ts";
import { isVaultSegment } from "./isVaultSegment.ts";
import { stringFieldsOf } from "./stringFieldsOf.ts";
import { vaultErrorOf } from "./vaultErrorOf.ts";

/** The part of a KV v2 read the provider uses. */
const kvResponseSchema = z.object({
  data: z.object({
    data: z.record(z.string(), z.unknown()),
    metadata: z.object({ version: z.number().int().positive() }),
  }),
});

/** The part of a leased read or a renewal the provider uses. */
const leaseResponseSchema = z.object({
  lease_id: z.string().min(1),
  lease_duration: z.number().nonnegative(),
  renewable: z.boolean(),
  data: z.record(z.string(), z.unknown()).nullish(),
});

/**
 * The `SecretProvider` for `vault://` references against one Vault, over
 * its HTTP API. KV v2 mounts give the current or a pinned version, kept in
 * memory for `cacheTtl`; dynamic mounts issue a new secret with a lease on
 * every call, which the caller renews and revokes. Tenants, mounts and
 * path prefixes are checked before Vault is called. Errors are
 * `FundusError`s naming the reference, never a value; nothing is logged.
 *
 * ```ts
 * const vault = createVaultSecretProvider(config.vault);
 * const resolver = createSecretResolver([vault]);
 * const { value } = await resolver.resolve("vault://secret/fundus/ten_a/github#token", { tenantId: "ten_a" });
 * ```
 */
export function createVaultSecretProvider(config: VaultConfig): VaultSecretProvider {
  const client = createVaultClient(config);
  const cache = createKvCache(config.cacheTtl);
  const leases = createLeaseBook(config.maxLeases);

  /** Reads a KV v2 secret, from the cache when it is fresh. */
  async function readKv(reference: IVaultSecretReference, context: ISecretResolveContext): Promise<KvSecret> {
    const subject = formatSecretReference(reference);
    const key = `${context.tenantId}\u0000${reference.mount}/${reference.path}\u0000${reference.version ?? ""}`;
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    const query = reference.version === undefined ? "" : `?version=${reference.version}`;
    const response = await client.request({
      method: "GET",
      path: `${reference.mount}/data/${encodeVaultPath(reference.path)}${query}`,
      signal: context.signal,
    });
    if (response.status !== 200) throw vaultErrorOf(response.status, subject);
    const parsed = kvResponseSchema.safeParse(response.body);
    if (!parsed.success) throw unexpectedAnswer(subject);
    const secret = {
      data: stringFieldsOf(parsed.data.data.data),
      version: parsed.data.data.metadata.version,
    };
    cache.set(key, secret);
    return secret;
  }

  /** Issues a dynamic secret at an authorised path. */
  async function issue(input: DynamicSecretPath, context: ISecretResolveContext): Promise<DynamicSecret> {
    const subject = `vault://${input.mount}/${input.path}`;
    if (!leases.hasRoom()) {
      throw new FundusError(
        "secret_provider_unavailable",
        "Too many live Vault leases; revoke unused ones.",
        {
          status: 503,
          details: { subject, maxLeases: config.maxLeases },
        },
      );
    }
    const response = await client.request({
      method: "GET",
      path: `${input.mount}/${encodeVaultPath(input.path)}`,
      signal: context.signal,
    });
    if (response.status !== 200) throw vaultErrorOf(response.status, subject);
    const parsed = leaseResponseSchema.safeParse(response.body);
    if (!parsed.success) throw unexpectedAnswer(subject);
    const { lease_id: id, lease_duration: seconds, renewable, data } = parsed.data;
    const { tokenExpiresAt } = response;
    const expiresAt = leaseEnd(seconds, tokenExpiresAt);
    if (!leases.add(id, { tenantId: context.tenantId, expiresAt, tokenExpiresAt })) {
      throw new FundusError(
        "secret_provider_rejected",
        `Vault returned a lease already issued for "${subject}".`,
        {
          status: 502,
          details: { subject },
        },
      );
    }
    return { data: stringFieldsOf(data ?? {}), lease: { id, renewable, expiresAt: new Date(expiresAt) } };
  }

  /** Revokes a lease without asking the tenant again. */
  async function revoke(leaseId: string, subject: string, signal?: AbortSignal): Promise<void> {
    const response = await client.request({
      method: "PUT",
      path: "sys/leases/revoke",
      body: { lease_id: leaseId },
      signal,
    });
    if (response.status !== 204 && response.status !== 200) throw vaultErrorOf(response.status, subject);
    leases.forget(leaseId);
  }

  return {
    scheme: "vault",

    resolve: async (input, context): Promise<IResolvedSecret> => {
      const reference = parseSecretReference(formatSecretReference(input));
      if (reference?.scheme !== "vault") throw malformed("The secret reference is malformed.");
      const subject = formatSecretReference(reference);
      const { tenantId } = context;
      const mount = authorizePath({
        config,
        tenantId,
        mount: reference.mount,
        path: reference.path,
        subject,
      });
      if (mount.kind === "kv") {
        const secret = await readKv(reference, context);
        return {
          value: fieldOf({ data: secret.data, field: reference.field, subject }),
          version: String(secret.version),
        };
      }
      if (reference.version !== undefined) throw malformed("Only KV secrets have versions.");
      const secret = await issue(reference, context);
      const { id, renewable, expiresAt } = secret.lease;
      try {
        return {
          value: fieldOf({ data: secret.data, field: reference.field, subject }),
          expiresAt,
          lease: { id, isRenewable: renewable },
        };
      } catch (error) {
        await revoke(id, subject).catch(() => undefined);
        throw error;
      }
    },

    readDynamicSecret: async (input, context) => {
      if (!isVaultSegment(input.mount) || !input.path.split("/").every(isVaultSegment)) {
        throw malformed("The secrets engine path is malformed.");
      }
      const subject = `vault://${input.mount}/${input.path}`;
      const { tenantId } = context;
      const mount = authorizePath({ config, tenantId, mount: input.mount, path: input.path, subject });
      if (mount.kind !== "dynamic") throw malformed(`"${input.mount}" is not a dynamic secrets mount.`);
      return issue(input, context);
    },

    renewLease: async (input, context) => {
      const issued = leases.find(input.leaseId);
      const { tenantId } = context;
      const subject = authorizeLease({ config, tenantId, leaseId: input.leaseId, issued });
      const increment = input.increment === undefined ? {} : { increment: Math.ceil(input.increment / 1000) };
      const response = await client.request({
        method: "PUT",
        path: "sys/leases/renew",
        body: { lease_id: input.leaseId, ...increment },
        signal: context.signal,
      });
      if (response.status === 400) {
        throw new FundusError("secret_lease_invalid", `Vault cannot renew the lease "${subject}".`, {
          status: 409,
          details: { subject },
        });
      }
      if (response.status !== 200) throw vaultErrorOf(response.status, subject);
      const parsed = leaseResponseSchema.safeParse(response.body);
      if (!parsed.success) throw unexpectedAnswer(subject);
      const { lease_id: id, lease_duration: seconds, renewable } = parsed.data;
      const tokenExpiresAt = issued?.tokenExpiresAt;
      const expiresAt = leaseEnd(seconds, tokenExpiresAt);
      if (issued !== undefined) leases.update(id, { ...issued, expiresAt });
      return { id, renewable, expiresAt: new Date(expiresAt) };
    },

    revokeLease: async (input, context) => {
      const issued = leases.find(input.leaseId);
      const { tenantId } = context;
      const subject = authorizeLease({ config, tenantId, leaseId: input.leaseId, issued });
      await revoke(input.leaseId, subject, context.signal);
    },
  };
}

/**
 * When a lease ends (epoch milliseconds): after its duration, but no later
 * than the token that issued it, because Vault revokes a token's leases
 * with the token.
 */
function leaseEnd(seconds: number, tokenExpiresAt: number | undefined): number {
  const end = Date.now() + seconds * 1000;
  return tokenExpiresAt === undefined ? end : Math.min(end, tokenExpiresAt);
}

/** `invalid_secret_reference` with a message. */
function malformed(message: string): FundusError {
  return new FundusError("invalid_secret_reference", message, { status: 400 });
}

/** The error for a `200` whose body is not what Vault answers. */
function unexpectedAnswer(subject: string): FundusError {
  return new FundusError("secret_provider_rejected", `Vault answered "${subject}" unexpectedly.`, {
    status: 502,
    details: { subject },
  });
}
