/** The subject's `lookup` under the current version and, while a rotation runs, the previous one. */
export interface ISubjectLookups {
  /** The `lookup` under the current key version. */
  readonly current: string;
  /** The `lookup` under every active version, the current one first. */
  readonly all: readonly string[];
}
