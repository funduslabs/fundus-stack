import type { IError } from "@fundusstack/platform-sdk/core";
import type { ISecretLocation, ISecretSourceResult } from "@fundusstack/server-sdk/secrets";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { useSourceValueCache } from "../clients/useSourceValueCache.ts";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import { sourceClientOf } from "./sourceClientOf.ts";
import { sourceValueKeyOf } from "./sourceValueKeyOf.ts";

/**
 * Reads values of a source for services: from memory while they are fresh
 * (`durations.secretSourceCache`), else from the source, and for a while
 * longer from memory when the source cannot be reached
 * (`durations.secretSourceStale`). A source that answers that a secret is
 * gone, or refuses the platform, ends what was cached.
 *
 * @param tenant - The tenant.
 * @param source - The source.
 * @param locations - The paths in the source and the names.
 * @returns One result per location, in their order.
 */
export async function readSourceValues(
  tenant: ITenant,
  source: ISecretSource,
  locations: readonly ISecretLocation[],
): Promise<ISecretSourceResult[]> {
  const cached = locations.map((location) => freshResultOf(source, location));
  const missing = locations.filter((_location, index) => cached[index] === undefined);
  const read = missing.length === 0 ? [] : await askSource(tenant, source, missing);
  return cached.map((result) => result ?? read.shift()).filter((result) => result !== undefined);
}

/** The cached value while it is fresh. */
function freshResultOf(source: ISecretSource, location: ISecretLocation): ISecretSourceResult | undefined {
  const known = useSourceValueCache().find(sourceValueKeyOf(source, location));
  const freshSince = Date.now() - usePlatformConfig().durations.secretSourceCache;
  return known === undefined || known.readAt < freshSince ? undefined : { ...location, value: known.value };
}

/** Asks the source, and keeps or forgets what it answers. */
async function askSource(
  tenant: ITenant,
  source: ISecretSource,
  locations: readonly ISecretLocation[],
): Promise<ISecretSourceResult[]> {
  const client = sourceClientOf(tenant, source);
  const answer = client.isOk ? await client.value.resolve(locations, { tenantId: tenant.id }) : client;
  if (!answer.isOk) {
    const { code, detail } = answer.error;
    return locations.map((location) => failedResultOf(source, location, { code, detail }));
  }
  return answer.value.map((result) => {
    const key = sourceValueKeyOf(source, result);
    if ("value" in result) useSourceValueCache().store(key, result.value);
    else useSourceValueCache().remove(key);
    return result;
  });
}

/** The value cached before while the source is only out of reach, else the error. */
function failedResultOf(
  source: ISecretSource,
  location: ISecretLocation,
  error: IError,
): ISecretSourceResult {
  const key = sourceValueKeyOf(source, location);
  if (error.code !== "secret_source_unavailable") useSourceValueCache().remove(key);
  const known = useSourceValueCache().find(key);
  return known === undefined ? { ...location, error } : { ...location, value: known.value };
}
