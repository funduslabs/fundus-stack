import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { Transporter } from "nodemailer";
import { createMailTransport } from "../services/createMailTransport.ts";
import { useSmtpMailConfig } from "./useSmtpMailConfig.ts";

/** The SMTP transport of `smtp`, which every mail is handed to. */
export const useMailTransport: IMemoized<Transporter> = memoize(() =>
  createMailTransport(useSmtpMailConfig().smtp),
);
