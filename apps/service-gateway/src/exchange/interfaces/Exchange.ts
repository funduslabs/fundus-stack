/** What the platform, or the cache, says to the exchange of one credential. */
export type Exchange =
  /** The JWT to send instead of the credential. */
  | { readonly kind: "token"; readonly token: string }
  /** The credential authenticates nobody: the request goes on without it. */
  | { readonly kind: "refused" }
  /** The platform offers no exchange (an older one, during an upgrade): the request goes on unchanged. */
  | { readonly kind: "unsupported" }
  /** The platform failed; its answer is the answer to the client. */
  | { readonly kind: "failed"; readonly answer: Response };
