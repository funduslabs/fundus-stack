import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createMailServiceClient, type IMailServiceClient } from "@fundusstack/server-sdk/mail";
import { valueOrExit } from "../services/valueOrExit.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/**
 * The signed client of the mail service of `platform.mail.service`, which
 * times out after `durations.mailTimeout`. A mail service the configuration check let
 * through but the client refuses ends the process.
 */
export const useMailServiceClient: IMemoized<IMailServiceClient> = memoize(() => {
  const { mail, durations } = usePlatformConfig();
  return valueOrExit(
    createMailServiceClient({
      url: mail.service.url,
      secret: mail.service.secret,
      timeout: durations.mailTimeout,
    }),
  );
});
