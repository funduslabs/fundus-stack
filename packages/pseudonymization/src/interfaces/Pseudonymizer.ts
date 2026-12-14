import type { Erasure } from "./Erasure.ts";
import type { JournalReplay } from "./JournalReplay.ts";
import type { KeyRotationProgress } from "./KeyRotationProgress.ts";
import type { KeyVersions } from "./KeyVersions.ts";
import type { Reidentification } from "./Reidentification.ts";
import type { ReidentifyInput } from "./ReidentifyInput.ts";
import type { RotateKeysInput } from "./RotateKeysInput.ts";
import type { StartKeyRotationInput } from "./StartKeyRotationInput.ts";
import type { SubjectInput } from "./SubjectInput.ts";
import type { TenantPurge } from "./TenantPurge.ts";
import type { TenantWorkInput } from "./TenantWorkInput.ts";

/**
 * The pseudonymization of one product (ADR 0013), made by
 * `createPseudonymizer`. Every call runs in the product's tenant
 * transaction passed as `sql`; a thrown error means roll it back.
 */
export interface Pseudonymizer {
  /** The subject's pseudonym, assigned on first use; `pseudonym_subject_erased` after erasure. */
  assign(input: SubjectInput): Promise<string>;
  /** Re-identifies a pseudonym with an approved, unused four-eyes approval. */
  reidentify(input: ReidentifyInput): Promise<Reidentification>;
  /** Erasure on `platform.user.deleted`: journals the subject and deletes its mapping row; idempotent. */
  forget(input: SubjectInput): Promise<Erasure>;
  /** The tenant's active key versions. */
  keyVersions(input: TenantWorkInput): Promise<KeyVersions>;
  /** Makes a new key version current; the rotation job then re-encrypts the rows. */
  startKeyRotation(input: StartKeyRotationInput): Promise<KeyVersions>;
  /** One step of the rotation job; call it, each in its own transaction, until `done`. */
  rotateKeys(input: RotateKeysInput): Promise<KeyRotationProgress>;
  /** After a restore, before serving: deletes restored rows of subjects the journal lists. */
  replayErasureJournal(input: TenantWorkInput): Promise<JournalReplay>;
  /**
   * When the product deletes the data of a tenant for good: fences the tenant, deletes the mapping and
   * names the key versions to destroy; the journal stays.
   */
  purgeTenant(input: TenantWorkInput): Promise<TenantPurge>;
  /** After the purge committed and the keys are destroyed: purges the journal and lifts the fence. */
  finishTenantPurge(input: TenantWorkInput): Promise<void>;
}
