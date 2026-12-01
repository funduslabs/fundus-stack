import type { ServiceAccount } from "./ServiceAccount.ts";

/**
 * Attributes of a service account an admin can change; absent members stay.
 */
export type ServiceAccountChanges = Partial<
  Pick<ServiceAccount, "name" | "description" | "status" | "expiresAt">
>;
