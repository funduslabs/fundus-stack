/**
 * A sign-in step of the scenario's own client.
 */
export interface ScenarioSignInInput {
  /** The alias whose address signs in. */
  readonly alias: string;
  /** `user` or `operator`. */
  readonly principalType: "user" | "operator";
  /** Alias of the tenant for users; absent for the operator address. */
  readonly tenant?: string;
}
