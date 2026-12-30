/** Why a new service account did not get its roles or its permissions. */
export interface IServiceAccountAccessRefusal {
  /** What it did not get. */
  readonly kind: "roles" | "permissions";
  /** The refusal of the platform. */
  readonly error: Error;
}
