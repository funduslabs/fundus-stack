import { type IMemoized, memoize } from "@fundusstack/core";
import { createMailTransport } from "../services/createMailTransport.ts";
import type { MailTransport } from "../interfaces/MailTransport.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/** The SMTP transport of `platform.mail.smtp` for sign-in codes and invitations. */
export const useMailTransport: IMemoized<MailTransport> = memoize(() =>
  createMailTransport(usePlatformConfig()),
);
