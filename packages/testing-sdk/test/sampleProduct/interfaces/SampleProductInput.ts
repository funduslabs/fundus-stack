/**
 * How to start the sample product.
 */
export interface SampleProductInput {
  /** The platform's base URL. */
  readonly platformUrl: string;
  /** The product's client secret. */
  readonly clientSecret: string;
  /** Connection URL of the application role; the schema is migrated already. */
  readonly databaseUrl: string;
}
