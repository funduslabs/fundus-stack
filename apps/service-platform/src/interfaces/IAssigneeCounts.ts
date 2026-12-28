/** How many principals hold a role directly, by kind. */
export interface IAssigneeCounts {
  /** Users the role is assigned to, without those who hold it through a team. */
  readonly users: number;
  /** Teams the role is assigned to. */
  readonly teams: number;
  /** Service accounts the role is assigned to. */
  readonly serviceAccounts: number;
}
