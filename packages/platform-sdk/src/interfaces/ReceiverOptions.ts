/** The receiver of the JWT a service asks for. */
export interface ReceiverOptions {
  /** The slug of the receiver (`aud`): `platform` (the default) or another service of the installation. */
  readonly audience?: string;
}
