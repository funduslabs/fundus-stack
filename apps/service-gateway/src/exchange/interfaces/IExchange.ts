/** What the platform, or the cache, says to the exchange of one credential. */
export type IExchange =
  /** The JWT to send instead of the credential. */
  | { readonly kind: "token"; readonly token: string }
  /** The credential authenticates nobody: the request goes on without it. */
  | { readonly kind: "refused" }
  /** The receiver is no service the caller may reach (`invalid_target`): no such product for the tenant. */
  | { readonly kind: "unknownReceiver" }
  /** The platform failed; its answer is the answer to the client. */
  | { readonly kind: "failed"; readonly answer: Response };
