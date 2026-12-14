/** What the preset records of a build to check it afterwards. */
export interface IBuildRecord {
  /** The paths of the modules in the emitted chunks, also those inside concatenated modules. */
  readonly resources: Set<string>;
  /** The emitted files other than the entry without a content hash in their name. */
  readonly unhashed: Set<string>;
}
