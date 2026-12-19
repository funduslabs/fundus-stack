import type { ILogProcessErrorsArgs } from "../interfaces/ILogProcessErrorsArgs.ts";

/**
 * Turns the errors Nitro and h3 print themselves into log entries of the
 * service logger, with only the error's name, code and stack trace (policy
 * § 10.2 (2), § 10.6 (3)): an unhandled rejection or uncaught exception is
 * logged at `error`, and h3 no longer prints an error before it hands it
 * to the error handler, which logs it. Called once by the service's Nitro
 * plugin; `nitro.config.ts` replaces Nitro's own handlers (README). The
 * process keeps running, as with Nitro's handlers.
 *
 * @param input - The logger of the service and the process whose events are listened to.
 * @returns A function that removes the handlers again (tests).
 */
export function logProcessErrors(input: ILogProcessErrorsArgs): () => void {
  // h3 reads `silent` from its own config object and offers no setter for it.
  if (input.nitroApp.h3 !== undefined) Object.assign(input.nitroApp.h3.config, { silent: true });
  const onRejection = (error: unknown): void => input.logger.error("unhandled rejection", { error });
  const onException = (error: Error): void => input.logger.error("uncaught exception", { error });
  process.on("unhandledRejection", onRejection);
  process.on("uncaughtException", onException);
  return () => {
    process.off("unhandledRejection", onRejection);
    process.off("uncaughtException", onException);
  };
}
