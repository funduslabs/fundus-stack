/**
 * @file Public API of `@fundusstack/pseudonymization` (ADR 0013): random
 * pseudonyms with an encrypted mapping per tenant, re-identification only
 * with a four-eyes approval, erasure with a journal, key rotation and the
 * tenant purge.
 */
export { createPseudonym } from "./services/createPseudonym.ts";
export { createPseudonymizer } from "./services/createPseudonymizer.ts";
export { createSqlErasureJournal } from "./repositories/createSqlErasureJournal.ts";
export { createSqlPseudonymKeys } from "./repositories/createSqlPseudonymKeys.ts";
export { erasureJournalMigrationSql } from "./services/erasureJournalMigrationSql.ts";
export type { IErasure } from "./interfaces/IErasure.ts";
export type { IErasureJournal } from "./interfaces/IErasureJournal.ts";
export type { IErasureJournalEntry } from "./interfaces/IErasureJournalEntry.ts";
export type { IContainsArgs } from "./interfaces/IContainsArgs.ts";
export type { IImportTenantKeyArgs } from "./interfaces/IImportTenantKeyArgs.ts";
export type { IJournalReplay } from "./interfaces/IJournalReplay.ts";
export type { IKeyRotationProgress } from "./interfaces/IKeyRotationProgress.ts";
export type { IKeyVersions } from "./interfaces/IKeyVersions.ts";
export type { IPruneArgs } from "./interfaces/IPruneArgs.ts";
export type { IPseudonymKey } from "./interfaces/IPseudonymKey.ts";
export type { IPseudonymKeys } from "./interfaces/IPseudonymKeys.ts";
export type { IPseudonymMigration } from "./interfaces/IPseudonymMigration.ts";
export type { IPseudonymizer } from "./interfaces/IPseudonymizer.ts";
export type { ICreatePseudonymizerArgs } from "./interfaces/ICreatePseudonymizerArgs.ts";
export type { IPseudonymSql } from "./interfaces/IPseudonymSql.ts";
export type { ISqlParameter } from "./interfaces/ISqlParameter.ts";
export type { IPseudonymTables } from "./interfaces/IPseudonymTables.ts";
export type { IPseudonymTenant } from "./interfaces/IPseudonymTenant.ts";
export type { IReidentification } from "./interfaces/IReidentification.ts";
export type { IReidentifyPseudonymArgs } from "./interfaces/IReidentifyPseudonymArgs.ts";
export type { IRotateKeysArgs } from "./interfaces/IRotateKeysArgs.ts";
export type { ICreateSqlErasureJournalArgs } from "./interfaces/ICreateSqlErasureJournalArgs.ts";
export type { ISqlPseudonymKeys } from "./interfaces/ISqlPseudonymKeys.ts";
export type { IPseudonymKeyStore } from "./interfaces/IPseudonymKeyStore.ts";
export type { IStartKeyRotationArgs } from "./interfaces/IStartKeyRotationArgs.ts";
export type { ISubject } from "./interfaces/ISubject.ts";
export type { ITenantWork } from "./interfaces/ITenantWork.ts";
export { isPseudonym } from "./services/isPseudonym.ts";
export { pseudonymMigrationSql } from "./services/pseudonymMigrationSql.ts";
export { pseudonymousActor } from "./services/pseudonymousActor.ts";
export { pseudonymTenantKeyMigrationSql } from "./services/pseudonymTenantKeyMigrationSql.ts";
export { REIDENTIFICATION_SUBJECT_TYPE } from "./constants/REIDENTIFICATION_SUBJECT_TYPE.ts";
