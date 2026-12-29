/** The properties of `interface_error`. For the module of a customer only `product` is there. */
export interface IUsageErrorProperties {
  /** The slug of the product whose code failed. */
  readonly product: string;
  /** The pattern of the route of the page on which it failed. */
  readonly route?: string;
  /** The name of the error, such as `TypeError`. */
  readonly error_name?: string;
  /** The code of the error, if it has one. */
  readonly error_code?: string;
  /** Function, file and line of every frame, one per line; never the message or the host of a file. */
  readonly stack?: string;
}
