import type { ITenantSettings } from "../../../interfaces/ITenantSettings.ts";

/**
 * Attributes of a tenant to change; absent members stay.
 */
export interface ITenantChanges {
  /** New address: only `platform.setup` changes it. */
  readonly host?: string;
  /** New display name. */
  readonly name?: string;
  /** New status: set by operators and by the end of the setup (`active`). */
  readonly status?: "active" | "suspended" | "deletion_due" | "being_deleted";
  /** Set when the tenant is marked for deletion, cleared when the deletion is cancelled. */
  readonly markedForDeletionAt?: Date | null;
  /** When operators were last reminded of the mark; cleared with a new one. */
  readonly deletionRemindedAt?: Date | null;
  /** When `platform.tenant.purge_due` was emitted. */
  readonly purgeDueAt?: Date;
  /** New end of a demo. */
  readonly expiresAt?: Date;
  /** New language for users who chose none. */
  readonly defaultLocale?: "en" | "de";
  /** New settings, complete. */
  readonly settings?: ITenantSettings;
}
