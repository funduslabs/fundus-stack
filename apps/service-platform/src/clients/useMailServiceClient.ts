import { type IMemoized, memoize } from "@fundusstack/core";
import { createMailServiceClient, type IMailServiceClient } from "@fundusstack/mail";
import { valueOrExit } from "../services/valueOrExit.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/**
 * The signed client of the mail service of `platform.mail.service`, which
 * times out after `durations.mailTimeout`; `undefined` while the
 * installation sends over SMTP. A mail service the configuration check let
 * through but the client refuses ends the process.
 */
export const useMailServiceClient: IMemoized<IMailServiceClient | undefined> = memoize(() => {
  const { mail, durations } = usePlatformConfig();
  if (mail.service === undefined) return undefined;
  return valueOrExit(
    createMailServiceClient({
      url: mail.service.url,
      secret: mail.service.secret,
      timeout: durations.mailTimeout,
    }),
  );
});
