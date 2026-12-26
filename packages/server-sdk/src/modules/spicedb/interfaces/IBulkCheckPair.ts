/**
 * One answer of SpiceDB's bulk check (`pairs[]`).
 */
export interface IBulkCheckPair {
  /** The answer, when the check succeeded. */
  readonly item?: { readonly permissionship?: string };
  /** Why the check failed. */
  readonly error?: { readonly code?: number; readonly message?: string };
}
