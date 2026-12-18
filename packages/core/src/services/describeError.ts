import type { ILoggedError } from "../interfaces/ILoggedError.ts";

/** A stack frame as V8 writes it; a line of a message does not end like this. */
const FRAME = /^\s+at (?:.*:\d+:\d+\)?|.*\((?:<anonymous>|native|index \d+)\))$/u;

/** How many causes of an error are described. */
const MAX_CAUSES = 3;

/**
 * Reduces a caught value to what may be logged: `name`, `code`, the frames
 * of the stack trace and the same of its causes. The message is cut from
 * the stack, which starts with it. A value that is not an `Error` is named
 * by its type only.
 */
export function describeError(thrown: unknown, causes: number = MAX_CAUSES): ILoggedError {
  if (!(thrown instanceof Error)) return { name: typeof thrown };
  const code: unknown = (thrown as { code?: unknown }).code;
  const stack = framesOf(thrown);
  return {
    name: thrown.name,
    ...(typeof code === "string" || typeof code === "number" ? { code } : {}),
    ...(stack === "" ? {} : { stack }),
    ...(thrown.cause === undefined || causes === 0 ? {} : { cause: describeError(thrown.cause, causes - 1) }),
  };
}

/** The frame lines of an error's stack, after its message. */
function framesOf(error: Error): string {
  const stack = error.stack ?? "";
  const start = error.message === "" ? -1 : stack.indexOf(error.message);
  return stack
    .slice(start === -1 ? 0 : start + error.message.length)
    .split("\n")
    .filter((line) => FRAME.test(line))
    .join("\n");
}
