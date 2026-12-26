import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IPseudonymKey } from "./IPseudonymKey.ts";
import type { ITenantWork } from "./ITenantWork.ts";

/**
 * The key store of the pseudonymization: one key per tenant and version,
 * 32 random bytes, made by the store itself. Made by
 * `createSqlPseudonymKeys`. Every call runs in the product's tenant
 * transaction passed as `sql`, so a key is committed together with what is
 * written under it. Never log or store the bytes it returns.
 */
export interface IPseudonymKeys {
  /** The bytes of a stored version, `undefined` when the tenant has no such version. Never creates one. */
  keyOf(input: IPseudonymKey): Promise<IResult<Uint8Array | undefined, IError>>;
  /** The bytes of a version, generating and storing a key first when there is none. */
  createKey(input: IPseudonymKey): Promise<IResult<Uint8Array, IError>>;
  /** The stored versions of a tenant, ascending. */
  versionsOf(input: ITenantWork): Promise<readonly number[]>;
  /** Deletes every key of a tenant; repeating it changes nothing. */
  destroy(input: ITenantWork): Promise<IResult<void, IError>>;
}
