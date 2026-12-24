/** Which operations of a service its public address serves, by the OpenAPI documents of the service. */
export interface IServiceOperations {
  /** Whether the document at the URL declares the operation of a method and raw path of `/api/<slug>/…` for the address. */
  readonly isServed: (input: {
    readonly documentUrl: string;
    readonly slug: string;
    readonly method: string;
    readonly path: string;
  }) => Promise<boolean>;
}
