import type { IRetargetArgs } from "../interfaces/IRetargetArgs.ts";

/**
 * The request with its path and query on the given origin: whatever origin
 * the client built it for (a path starting with `//`, say) is ignored.
 */
export function retarget({ request, origin, headers, body }: IRetargetArgs): Request {
  const url = new URL(request.url);
  const target = new URL(origin);
  target.pathname = url.pathname;
  target.search = url.search;
  return new Request(target, {
    method: request.method,
    headers,
    signal: request.signal,
    ...(body === undefined ? {} : { body }),
  });
}
