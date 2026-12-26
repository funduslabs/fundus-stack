import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IDatabaseContext } from "../../../interfaces/IDatabaseContext.ts";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import type { ISealingKeys } from "../interfaces/ISealingKeys.ts";
import { hmacKeyOf } from "./hmacKeyOf.ts";

/**
 * Reads the keys of a tenant that values are sealed with, before the
 * transaction that stores them.
 *
 * @param context - The trace of the work.
 * @param tenantId - The tenant.
 * @returns The keys, or why one cannot be read.
 */
export async function readSealingKeys(
  context: IDatabaseContext,
  tenantId: string,
): Promise<IResult<ISealingKeys, IRequestError>> {
  const keyRing = await keyRingOf(tenantId);
  if (!keyRing.isOk) return keyRing;
  const hmacKey = await hmacKeyOf(context, tenantId);
  return hmacKey.isOk ? ok({ keyRing: keyRing.value, hmacKey: hmacKey.value }) : hmacKey;
}
