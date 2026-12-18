/** A master key in the transit engine of OpenBao or HashiCorp Vault. */
export interface ITransitKeyManagementConfig {
  /** Discriminator. */
  readonly type: "transit";
  /** Base URL of the server, e.g. `https://openbao:8200`. */
  readonly address: string;
  /** Mount of the transit engine. */
  readonly mount: string;
  /** Name of the transit key (type `aes256-gcm96`). */
  readonly key: string;
  /** A token; a reference such as `${env:NAME}`. Give this or `tokenFile`. */
  readonly token?: string | undefined;
  /** A file with the token, read for every request, as written by an agent. */
  readonly tokenFile?: string | undefined;
  /** Namespace, where the server has them. */
  readonly namespace?: string | undefined;
}
