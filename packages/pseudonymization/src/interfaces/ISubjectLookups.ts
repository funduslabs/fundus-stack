/** The subject's `lookup` under the current version and, while a rotation runs, the previous one. */
export interface ISubjectLookups {
  readonly current: string;
  readonly all: readonly string[];
}
