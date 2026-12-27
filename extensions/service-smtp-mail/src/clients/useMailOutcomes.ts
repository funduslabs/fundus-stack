import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { ITelemetry } from "@fundusstack/server-sdk/http";
import { useTelemetry } from "./useTelemetry.ts";

/** The counter `fundus.smtp-mail.mails`: the mails the platform posted, by `outcome` and `kind`. */
export const useMailOutcomes: IMemoized<ReturnType<ITelemetry["meter"]["createCounter"]>> = memoize(() =>
  useTelemetry().meter.createCounter("fundus.smtp-mail.mails", {
    description: "Mails the platform posted, by outcome (sent, duplicate, refused, failed) and kind.",
    unit: "{mail}",
  }),
);
