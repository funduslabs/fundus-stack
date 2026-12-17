import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ServiceAccountRefusal } from "./ServiceAccountRefusal.ts";

/**
 * The result of creating or changing a service account inside its
 * transaction: the account as stored, or why the change was refused.
 */
export type ServiceAccountChange =
  | { readonly kind: "done"; readonly serviceAccount: ServiceAccount }
  | ServiceAccountRefusal;
