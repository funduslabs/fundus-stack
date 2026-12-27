/** One error object of an error answer of a Fundus service. */
export interface IApiErrorObject {
  /** Its code, when the service sent one. */
  readonly code?: string;
  /** What happened, when the service said it. */
  readonly detail?: string;
  /** Where the invalid input is, when the service said it. */
  readonly source?: object;
}
