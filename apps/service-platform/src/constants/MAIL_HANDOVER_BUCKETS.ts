/**
 * The buckets of `fundus.platform.mail.handover.duration`, in seconds: from
 * a hand-over in the first round of the worker to one after an hour of
 * retries, with the 10 minutes of a sign-in code in between.
 */
export const MAIL_HANDOVER_BUCKETS = [
  0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30, 60, 120, 300, 600, 1800, 3600,
] as const;
