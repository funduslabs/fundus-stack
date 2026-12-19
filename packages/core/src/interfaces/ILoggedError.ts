/** What a log entry says about a caught error: never its message or any other property (policy § 10.6 (3)). */
export interface ILoggedError {
  /** The error class name, or the type of a thrown value that is no `Error`. */
  readonly name: string;
  /** The `code` of the error, when it is a string or a number. */
  readonly code?: string | number;
  /** The frames of the stack trace, without the first line that repeats the message. */
  readonly stack?: string;
  /** The error that caused this one. */
  readonly cause?: ILoggedError;
}
