import { logProcessErrors } from "@fundusstack/server-sdk/http";
import { definePlugin } from "nitro";
import { useLogger } from "../clients/useLogger.ts";
import { useMailTransport } from "../clients/useMailTransport.ts";
import { useSentMails } from "../clients/useSentMails.ts";
import { useServerApplication } from "../clients/useServerApplication.ts";
import { useSmtpMailConfig } from "../clients/useSmtpMailConfig.ts";
import { useTelemetry } from "../clients/useTelemetry.ts";

/**
 * The one Nitro plugin of the service: reads the configuration at start, so
 * that one the service cannot run with stops it, creates the shared objects
 * of `clients/`, warns when mails may go out in plain text, and on shutdown
 * closes the SMTP transport and flushes traces and metrics.
 */
export default definePlugin((nitroApp) => {
  const config = useSmtpMailConfig();
  const logger = useLogger();
  logProcessErrors({ nitroApp, logger });
  useServerApplication();
  useSentMails();
  const transport = useMailTransport();
  if (config.smtp.tls === "starttls" && !config.smtp.isTlsRequired) {
    logger.warn("mails go out in plain text when the mail server offers no STARTTLS");
  }
  logger.info("service started");
  nitroApp.hooks.hook("close", async () => {
    logger.info("service stopping");
    transport.close();
    await useTelemetry().shutdown();
  });
});
