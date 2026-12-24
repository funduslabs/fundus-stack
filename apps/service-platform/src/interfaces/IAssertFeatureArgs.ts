/**
 * A feature an operation offers, asked for by its name.
 */
export interface IAssertFeatureArgs<TFeatures extends readonly { readonly name: string }[]> {
  /** The declared features, `DEMO_FEATURES`. */
  readonly features: TFeatures;
  /** The name of one of them; a name that is not declared does not compile. */
  readonly name: TFeatures[number]["name"];
}
