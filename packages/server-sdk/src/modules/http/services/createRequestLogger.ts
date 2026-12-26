import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IRequestLogger } from "../interfaces/IRequestLogger.ts";

/**
 * Creates the logger of one request: it logs as `base` until the caller is
 * known, and with `sub`, `tenantId` and `act` from then on, also for
 * whoever already holds it.
 *
 * @param base - The logger entries go through until the caller is known.
 * @returns The logger and `identifyCaller`, which adds the caller to every later entry.
 */
export function createRequestLogger(base: ILogger): IRequestLogger {
  let current = base;
  return {
    logger: {
      debug: (msg, fields) => current.debug(msg, fields),
      info: (msg, fields) => current.info(msg, fields),
      warn: (msg, fields) => current.warn(msg, fields),
      error: (msg, fields) => current.error(msg, fields),
      child: (fields) => current.child(fields),
    },
    identifyCaller: ({ sub, tenantId, act }) => {
      current = current.child({
        sub,
        ...(tenantId === undefined ? {} : { tenantId }),
        ...(act === undefined ? {} : { act: { sub: act.sub } }),
      });
    },
  };
}
