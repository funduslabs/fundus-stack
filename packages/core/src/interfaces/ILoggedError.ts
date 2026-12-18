/** What a log entry says about a caught error: never its message or any other property (policy § 10.6 (3)). */
export interface ILoggedError {
  readonly name: string;
  readonly code?: string | number;
  /** The frames of the stack trace, without the first line that repeats the message. */
  readonly stack?: string;
  /** The error that caused this one. */
  readonly cause?: ILoggedError;
}
