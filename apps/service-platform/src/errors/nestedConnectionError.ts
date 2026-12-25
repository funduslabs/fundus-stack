/** Frames of the stack, enough to reach the caller. */
const STACK_FRAMES = 40;

/**
 * Where a connection was asked for inside an open transaction, for the log
 * (`limitConnectionWait`).
 *
 * @returns The error, whose stack leads there.
 */
export function nestedConnectionError(): Error {
  const { stackTraceLimit } = Error;
  Error.stackTraceLimit = STACK_FRAMES;
  const error = new Error("A second connection was taken inside a transaction.");
  Error.stackTraceLimit = stackTraceLimit;
  return error;
}
