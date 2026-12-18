/** A master key in files, such as a mounted Kubernetes secret. */
export interface IFileKeyManagementConfig {
  /** Discriminator. */
  readonly type: "file";
  /** Id of the master key new data keys are wrapped with; one of `keys`. */
  readonly active: string;
  /** The path of every master key file by id; a file holds the base64 of 32 bytes. */
  readonly keys: Readonly<Record<string, string>>;
}
