/** The arguments of `useRotateSecret`. */
export interface IUseRotateSecretArgs {
  /** Gets the new secret, which the platform answers only once. */
  readonly onRotated: (secret: string) => void;
  /** Reports a failure. */
  readonly onError: (error: Error) => void;
}
