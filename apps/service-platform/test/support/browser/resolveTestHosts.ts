import dns, { type LookupAddress, type LookupOptions } from "node:dns";
import { testBaseHost } from "../testBaseHost.ts";

/** Whether `resolveTestHosts` already replaced the lookup. */
let resolving = false;

/**
 * Makes `*.platform.test` resolve to 127.0.0.1 in this process, so the page
 * of the host runs on its real tenant origin (`http://acme-….platform.test:<port>`)
 * against the service: jsdom loads scripts and the page's `fetch` calls
 * through Node.js networking, which looks host names up with `dns.lookup`.
 */
export function resolveTestHosts(): void {
  if (resolving) return;
  resolving = true;
  const lookup = dns.lookup;
  const replaced = (
    hostname: string,
    options: LookupOptions | number | ((...args: unknown[]) => void),
    callback?: (error: Error | null, address: string | LookupAddress[], family?: number) => void,
  ): void => {
    const done = typeof options === "function" ? options : callback;
    const all = typeof options === "object" && options.all === true;
    if (done !== undefined && (hostname === testBaseHost || hostname.endsWith(`.${testBaseHost}`))) {
      if (all) done(null, [{ address: "127.0.0.1", family: 4 }]);
      else done(null, "127.0.0.1", 4);
      return;
    }
    (lookup as (...args: unknown[]) => void)(hostname, options, callback);
  };
  dns.lookup = replaced as typeof dns.lookup;
}
