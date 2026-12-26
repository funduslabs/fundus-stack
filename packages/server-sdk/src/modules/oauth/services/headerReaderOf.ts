import type { IHeaderReader } from "../interfaces/IHeaderReader.ts";

/**
 * A reader of the header that starts at its beginning.
 *
 * @param header - The header value to read, e.g. a `WWW-Authenticate` header.
 * @returns The reader, positioned at the start of `header`.
 */
export function headerReaderOf(header: string): IHeaderReader {
  let index = 0;
  return {
    match: (pattern) => {
      const sticky = new RegExp(pattern, "y");
      sticky.lastIndex = index;
      const result = sticky.exec(header);
      if (result !== null) index = sticky.lastIndex;
      return result;
    },
    position: () => index,
    moveTo: (position) => {
      index = position;
    },
    isDone: () => index >= header.length,
  };
}
