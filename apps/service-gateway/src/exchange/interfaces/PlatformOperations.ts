/** What the gateway knows of the operations of `service-platform`, from its OpenAPI document. */
export interface PlatformOperations {
  /**
   * Whether the gateway sends a JWT instead of the credential to the operation
   * of a method and path.
   */
  readonly takesExchangedJwt: (input: { readonly method: string; readonly path: string }) => Promise<boolean>;
}
