/** Where the form that creates a client credential shows a refusal. */
export interface ICredentialErrors {
  /** The name is taken. */
  readonly isNameTaken: boolean;
  /** The platform refused the name. */
  readonly isNameInvalid: boolean;
  /** The key is no public RSA or EC key, or the platform cannot use it. */
  readonly isKeyRefused: boolean;
  /** A refusal that belongs to no field, shown above them. */
  readonly isOther: boolean;
}
