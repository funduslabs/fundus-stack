import type { PlatformConfig } from "../../../../config/interfaces/PlatformConfig.ts";
import type { MailTransport } from "./MailTransport.ts";

/**
 * The part of the application context that sending mail needs.
 */
export interface MailContext {
  /** The configuration, for the sender address. */
  readonly config: PlatformConfig;
  /** The SMTP transport. */
  readonly mailer: MailTransport;
}
