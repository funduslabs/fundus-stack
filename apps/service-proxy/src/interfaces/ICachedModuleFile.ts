/** A file of a module as the module proxy keeps it. */
export interface ICachedModuleFile {
  /** The bytes of the file, as the module's server sent them. */
  readonly body: Uint8Array<ArrayBuffer>;
  /** The `ETag` the module's server sent, if any. */
  readonly etag?: string;
}
