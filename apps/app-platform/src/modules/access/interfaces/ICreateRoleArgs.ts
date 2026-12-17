import type { IRoleInput } from "./IRoleInput.ts";

/** A custom role to create. */
export interface ICreateRoleArgs extends IRoleInput {
  /** The permissions it confers. */
  readonly permissionIds: readonly string[];
  /** Kept for retries of the same submission (`useIdempotencyKey`). */
  readonly idempotencyKey: string;
}
