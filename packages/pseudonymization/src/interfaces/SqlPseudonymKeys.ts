import type { IError, IResult } from "@fundusstack/core";
import type { ImportPseudonymKeyInput } from "./ImportPseudonymKeyInput.ts";
import type { PseudonymKeys } from "./PseudonymKeys.ts";
import type { TenantWorkInput } from "./TenantWorkInput.ts";

/** The `PseudonymKeys` of `createSqlPseudonymKeys`: also imports and re-encrypts stored keys. */
export interface SqlPseudonymKeys extends PseudonymKeys {
  /**
   * Stores a key that exists already, to move it here. Importing the same
   * key again changes nothing; another key for a stored version is
   * `conflict`, and a tenant being purged is `tenant_purged`.
   */
  importKey(input: ImportPseudonymKeyInput): Promise<IResult<void, IError>>;
  /**
   * After `DataKeys.rotate`, once the new data key is active: encrypts the
   * tenant's stored keys with it and returns how many it changed. The keys themselves,
   * and so the pseudonyms, stay the same.
   */
  reEncryptKeys(input: TenantWorkInput): Promise<IResult<number, IError>>;
}
