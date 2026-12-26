import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { loadSmtpMailConfig } from "../config/loadSmtpMailConfig.ts";
import type { ISmtpMailConfig } from "../interfaces/ISmtpMailConfig.ts";
import { valueOrExit } from "../services/valueOrExit.ts";

/** `extensions.smtp-mail` of `fundus.config.yaml`; an invalid one ends the process. */
export const useSmtpMailConfig: IMemoized<ISmtpMailConfig> = memoize(() => valueOrExit(loadSmtpMailConfig()));
