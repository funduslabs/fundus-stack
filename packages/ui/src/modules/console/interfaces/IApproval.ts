/** A request that waits for approval in the example console. */
export interface IApproval {
  /** ID of the request. */
  readonly id: string;
  /** Name of the member or agent who asks. */
  readonly who: string;
  /** What they ask for. */
  readonly what: string;
  /** Why they ask. */
  readonly why: string;
  /** How long the request has been waiting. */
  readonly age: string;
}
