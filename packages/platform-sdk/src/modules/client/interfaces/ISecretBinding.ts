import type { components } from "../../../generated/v1.ts";

/** A secret bound to a service, which can resolve it. */
export interface ISecretBinding extends Required<components["schemas"]["SecretBindingsAttributes"]> {
  /** The id of the binding. */
  readonly id: string;
}
