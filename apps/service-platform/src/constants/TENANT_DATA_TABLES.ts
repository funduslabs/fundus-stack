import type { ITenantDataTable } from "../interfaces/ITenantDataTable.ts";

/**
 * Every table of the schema with a column `tenant_id`, in the order the final
 * deletion of a tenant deletes its rows: rows that reference others first, the
 * outbox last, so that whatever a late write queued goes too. A table that is
 * missing here stops every deletion before anything is deleted
 * (`assertDeletionCoversSchema`).
 */
export const TENANT_DATA_TABLES: readonly ITenantDataTable[] = [
  { table: "secrets_binding" },
  { table: "secrets_folder_grant" },
  { table: "secrets_secret" },
  { table: "secrets_folder" },
  { table: "secrets_source" },
  { table: "secrets_hmac_key" },
  { table: "webhooks_delivery" },
  { table: "webhooks_subscription" },
  { table: "notifications_notification" },
  { table: "oauth_token" },
  { table: "oauth_authorization_code" },
  { table: "oauth_authorization" },
  { table: "oauth_consent" },
  { table: "oauth_grant" },
  { table: "oauth_application" },
  { table: "identity_external_identity" },
  { table: "identity_identity_provider" },
  { table: "identity_delegation", objectType: "delegation" },
  { table: "identity_recovery_code" },
  { table: "identity_mfa_factor" },
  { table: "identity_session" },
  { table: "identity_sign_in" },
  { table: "identity_service_account_token" },
  { table: "identity_service_account_credential" },
  { table: "access_role_permission" },
  { table: "access_assignment" },
  { table: "access_role", objectType: "role" },
  { table: "directory_team_member" },
  { table: "directory_team", objectType: "team" },
  { table: "directory_service_account", objectType: "service_account" },
  { table: "directory_invitation" },
  { table: "directory_user", objectType: "user" },
  { table: "events_received_event" },
  { table: "registry_address_certificate_authority" },
  { table: "registry_customer_module" },
  { table: "registry_customer_service" },
  { table: "registry_enabled_product" },
  { table: "registry_gateway_route" },
  { table: "registry_local_module" },
  { table: "registry_product_deletion" },
  { table: "trust_tenant_authority" },
  { table: "data_key" },
  { table: "tenancy_logo" },
  { table: "tenancy_deletion_confirmation" },
  { table: "mail_message" },
  { table: "outbox_message" },
] as const;
