import type { IError, IResult } from "@fundusstack/core";
import type { Erasure } from "./Erasure.ts";
import type { JournalReplay } from "./JournalReplay.ts";
import type { KeyRotationProgress } from "./KeyRotationProgress.ts";
import type { KeyVersions } from "./KeyVersions.ts";
import type { Reidentification } from "./Reidentification.ts";
import type { ReidentifyInput } from "./ReidentifyInput.ts";
import type { RotateKeysInput } from "./RotateKeysInput.ts";
import type { StartKeyRotationInput } from "./StartKeyRotationInput.ts";
import type { SubjectInput } from "./SubjectInput.ts";
import type { TenantWorkInput } from "./TenantWorkInput.ts";

/**
 * The pseudonymization of one product (ADR 0013), made by
 * `createPseudonymizer`. Every call runs in the product's tenant
 * transaction passed as `sql`; a failed result means roll it back.
 */
export interface Pseudonymizer {
  /** The subject's pseudonym, assigned on first use; `pseudonym_subject_erased` after erasure. */
  assign(input: SubjectInput): Promise<IResult<string, IError>>;
  /** Re-identifies a pseudonym with an approved, unused four-eyes approval. */
  reidentify(input: ReidentifyInput): Promise<IResult<Reidentification, IError>>;
  /** Erasure on `platform.user.deleted`: journals the subject and deletes its mapping row; idempotent. */
  forget(input: SubjectInput): Promise<IResult<Erasure, IError>>;
  /** The tenant's active key versions. */
  keyVersions(input: TenantWorkInput): Promise<IResult<KeyVersions, IError>>;
  /** Generates a new key version and makes it current; the rotation job then re-encrypts the rows. */
  startKeyRotation(input: StartKeyRotationInput): Promise<IResult<KeyVersions, IError>>;
  /** One step of the rotation job; call it, each in its own transaction, until `done`. */
  rotateKeys(input: RotateKeysInput): Promise<IResult<KeyRotationProgress, IError>>;
  /** After a restore, before serving: deletes restored rows of subjects the journal lists. */
  replayErasureJournal(input: TenantWorkInput): Promise<IResult<JournalReplay, IError>>;
  /**
   * When the product deletes the data of a tenant for good: fences the tenant and deletes its mapping
   * and keys; the journal stays. Repeating it changes nothing.
   */
  purgeTenant(input: TenantWorkInput): Promise<IResult<void, IError>>;
  /** After the purge committed: purges the journal and lifts the fence. */
  finishTenantPurge(input: TenantWorkInput): Promise<IResult<void, IError>>;
}
