/** A team below another one. */
export interface ISubteam {
  /** Id of the subteam. */
  readonly id: string;
  /** Id of its parent. */
  readonly parentId: string | null;
}
