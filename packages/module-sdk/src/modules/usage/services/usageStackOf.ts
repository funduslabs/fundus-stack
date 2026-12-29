/** A frame of Chromium: `at name (file:line:column)` or `at file:line:column`. */
const CHROMIUM_FRAME = /^\s*at (?:(.*?) \()?(\S+?):(\d+):(\d+)\)?$/u;

/** A frame of Firefox and Safari: `name@file:line:column`. */
const OTHER_FRAME = /^([^@]*)@(\S+?):(\d+):(\d+)$/u;

/** A name of a function, not a computed one that may contain data. */
const FUNCTION = /^(?:async )?(?:new )?[\w$.<>/]{1,100}$/u;

/** A file with code: the address of a page can be in a stack too, and names a resource. */
const CODE_FILE = /\.[cm]?[jt]sx?$/u;

/** The files of the modules of customers, whose slug names the customer. */
const CUSTOMER_FILE = /^\/_modules\/x-/u;

/** The most frames that are reported. */
const MAX_FRAMES = 50;

/**
 * The stack trace of an error with only function, file, line and column. The
 * message, the host and the query of every file, and frames outside the code
 * of the console and its products are left out.
 *
 * @param error The error.
 * @returns One line per frame; empty without a readable one.
 */
export function usageStackOf({ stack = "", message }: Error): string {
  return withoutMessage(stack, message)
    .split("\n")
    .flatMap((line) => frameOf(line) ?? [])
    .slice(0, MAX_FRAMES)
    .join("\n");
}

/** The stack after its header: a message of several lines could look like a frame. */
function withoutMessage(stack: string, message: string): string {
  const start = message === "" ? -1 : stack.indexOf(message);
  return start === -1 || stack.slice(0, start).includes("\n") ? stack : stack.slice(start + message.length);
}

/** A line of a stack as it is reported, or `undefined` for one that is not. */
function frameOf(line: string): string | undefined {
  const [, name = "", address = "", row = "", column = ""] =
    CHROMIUM_FRAME.exec(line) ?? OTHER_FRAME.exec(line) ?? [];
  const file = fileOf(address);
  return file === undefined
    ? undefined
    : `at ${FUNCTION.test(name) ? name : "<anonymous>"} (${file}:${row}:${column})`;
}

/** The path of a file with code of the console or a product, or `undefined` for any other address. */
function fileOf(address: string): string | undefined {
  const url = URL.parse(address);
  if (url === null || !/^https?:$/u.test(url.protocol)) return undefined;
  return CODE_FILE.test(url.pathname) && !CUSTOMER_FILE.test(url.pathname) ? url.pathname : undefined;
}
