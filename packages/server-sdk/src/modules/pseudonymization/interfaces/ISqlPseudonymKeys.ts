import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IImportTenantKeyArgs } from "./IImportTenantKeyArgs.ts";
import type { IPseudonymKeys } from "./IPseudonymKeys.ts";
import type { ITenantWork } from "./ITenantWork.ts";

/** The `IPseudonymKeys` of `createSqlPseudonymKeys`: also imports and re-encrypts stored keys. */
export interface ISqlPseudonymKeys extends IPseudonymKeys {
  /**
   * Stores a key that exists already, to move it here. Importing the same
   * key again changes nothing; another key for a stored version is
   * `conflict`, and a tenant being purged is `tenant_purged`.
   */
  importKey(input: IImportTenantKeyArgs): Promise<IResult<void, IError>>;
  /**
   * After `DataKeys.rotate`, once the new data key is active: encrypts the
   * tenant's stored keys with it and returns how many it changed. The keys themselves,
   * and so the pseudonyms, stay the same.
   */
  reEncryptKeys(input: ITenantWork): Promise<IResult<number, IError>>;
}
