import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IErasure } from "./IErasure.ts";
import type { IJournalReplay } from "./IJournalReplay.ts";
import type { IKeyRotationProgress } from "./IKeyRotationProgress.ts";
import type { IKeyVersions } from "./IKeyVersions.ts";
import type { IReidentification } from "./IReidentification.ts";
import type { IReidentifyPseudonymArgs } from "./IReidentifyPseudonymArgs.ts";
import type { IRotateKeysArgs } from "./IRotateKeysArgs.ts";
import type { IStartKeyRotationArgs } from "./IStartKeyRotationArgs.ts";
import type { ISubject } from "./ISubject.ts";
import type { ITenantWork } from "./ITenantWork.ts";

/**
 * The pseudonymization of one product, made by
 * `createPseudonymizer`. Every call runs in the product's tenant
 * transaction passed as `sql`; a failed result means roll it back.
 */
export interface IPseudonymizer {
  /** The subject's pseudonym, assigned on first use; `pseudonym_subject_erased` after erasure. */
  assign(input: ISubject): Promise<IResult<string, IError>>;
  /** Re-identifies a pseudonym with an approved, unused four-eyes approval. */
  reidentify(input: IReidentifyPseudonymArgs): Promise<IResult<IReidentification, IError>>;
  /** IErasure on `platform.user.deleted`: journals the subject and deletes its mapping row; idempotent. */
  forget(input: ISubject): Promise<IResult<IErasure, IError>>;
  /** The tenant's active key versions. */
  keyVersions(input: ITenantWork): Promise<IResult<IKeyVersions, IError>>;
  /** Generates a new key version and makes it current; the rotation job then re-encrypts the rows. */
  startKeyRotation(input: IStartKeyRotationArgs): Promise<IResult<IKeyVersions, IError>>;
  /** One step of the rotation job; call it, each in its own transaction, until `done`. */
  rotateKeys(input: IRotateKeysArgs): Promise<IResult<IKeyRotationProgress, IError>>;
  /** After a restore, before serving: deletes restored rows of subjects the journal lists. */
  replayErasureJournal(input: ITenantWork): Promise<IResult<IJournalReplay, IError>>;
  /**
   * When the product deletes the data of a tenant for good: fences the tenant and deletes its mapping
   * and keys; the journal stays. Repeating it changes nothing.
   */
  purgeTenant(input: ITenantWork): Promise<IResult<void, IError>>;
  /** After the purge committed: purges the journal and lifts the fence. */
  finishTenantPurge(input: ITenantWork): Promise<IResult<void, IError>>;
}
