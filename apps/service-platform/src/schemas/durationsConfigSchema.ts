import { z } from "zod";
import { durationSchema } from "@fundusstack/server-sdk/config";

/** Lifetimes and intervals; short in the test configuration. */
export const durationsConfigSchema = z
  .object({
    /**
     * How long a request may take to arrive completely before it is cut off.
     * Well below the 30 seconds between the end of the filling of a demo and
     * its hand-over.
     */
    requestBody: durationSchema.prefault("15s"),
    /** How long an emailed sign-in code is valid. */
    signInCode: durationSchema.prefault("10m"),
    /**
     * Pause after the first mail with a sign-in code to an address before the
     * next; four times as long after every further one, up to
     * `signInCodePauseLimit`. Within it a sign-in takes the code that is out.
     */
    signInCodeResend: durationSchema.prefault("30s"),
    /**
     * Longest pause between two mails with a sign-in code to one address. Up to
     * the life of a code (`signInCode`) nobody waits, because a code is out all
     * the time; longer pauses cap the mails a day further (`2h`: 16).
     */
    signInCodePauseLimit: durationSchema.prefault("10m"),
    /** How long a sign-in counts as recent for operations that need reauthentication. */
    reauthentication: durationSchema.prefault("10m"),
    /** How long an unwrapped data key is kept in memory. */
    dataKeyCache: durationSchema.prefault("1m"),
    /** Lifetime of a browser session. */
    session: durationSchema.prefault("12h"),
    /** Lifetime of an OAuth authorization code. */
    authorizationCode: durationSchema.prefault("60s"),
    /** How long a pending authorization waits on the consent screen. */
    authorizationRequest: durationSchema.prefault("10m"),
    /** Lifetime of an OAuth access token. */
    accessToken: durationSchema.prefault("1h"),
    /** Lifetime of an OAuth refresh token. */
    refreshToken: durationSchema.prefault("30d"),
    /** How long an invitation can be accepted. */
    invitation: durationSchema.prefault("7d"),
    /** Removed together with `rateLimits.requestsPerClient`. */
    rateLimitWindow: z
      .never({
        error:
          "platform.durations.rateLimitWindow is gone: service-gateway limits every request, set gateway.durations.rateLimitWindow.",
      })
      .optional(),
    /** Window in which `rateLimits.signInsPerAddress` is counted. */
    signInAddressWindow: durationSchema.prefault("1h"),
    /** How often `lastActiveAt` of a session is updated at most. */
    sessionActivity: durationSchema.prefault("1m"),
    /** How long expired sessions and sign-ins are kept before they are deleted. */
    sessionRetention: durationSchema.prefault("30d"),
    /** Pause between two deletions of the sessions and sign-ins past `sessionRetention`. */
    sessionPurge: durationSchema.prefault("1h"),
    /** How long in-app notifications are kept before they are deleted. */
    notificationRetention: durationSchema.prefault("90d"),
    /** Pause between two deletions of the notifications past `notificationRetention`. */
    notificationPurge: durationSchema.prefault("1h"),
    /**
     * Grace period before a final deletion: how long a tenant stays marked for
     * deletion, and the data of a disabled product is kept, before an operator
     * may start the final deletion. Until then the deletion can be undone, so a
     * shorter period leaves less time to undo one.
     */
    deletionPeriod: durationSchema.prefault("30d"),
    /**
     * Pause between two checks for tenants, and disabled products' data, whose
     * final deletion can run (all services confirmed), and for reminders of what
     * waits.
     */
    tenantDeletionPoll: durationSchema.prefault("1m"),
    /**
     * How often operators are reminded by email of what waits to be deleted
     * (`Data lifecycle`): the first reminder of a tenant or a product comes
     * this long after the mark or the disabling, the next this long after
     * the last one.
     */
    deletionReminder: durationSchema.prefault("7d"),
    /** How long a stored response is replayed for the same `Idempotency-Key`. */
    idempotencyKey: durationSchema.prefault("24h"),
    /** How long one readiness check may take before it counts as failed. */
    readinessTimeout: durationSchema.prefault("2s"),
    /** Pause before a failed start step (migrations, SpiceDB schema) is tried again. */
    startRetry: durationSchema.prefault("2s"),
    /** Pause of the outbox dispatcher when it found nothing to do. */
    outboxPoll: durationSchema.prefault("1s"),
    /** How long a claimed outbox message stays with its replica before another may take it. */
    outboxLease: durationSchema.prefault("1m"),
    /** Delay before the first retry of a failed outbox message; doubles with every attempt. */
    outboxRetry: durationSchema.prefault("5s"),
    /** How long processed outbox messages are kept before they are deleted; `dead` ones stay. */
    outboxRetention: durationSchema.prefault("7d"),
    /** How long a webhook endpoint may take to answer a delivery. */
    webhookTimeout: durationSchema.prefault("10s"),
    /** Delay before the first retry of a failed delivery; doubles with every attempt. */
    webhookRetry: durationSchema.prefault("30s"),
    /** Pause of the delivery worker when no delivery was due. */
    webhookPoll: durationSchema.prefault("1s"),
    /** How long the mail service may take to answer the hand-over of a mail. */
    mailTimeout: durationSchema.prefault("10s"),
    /**
     * Delay before the first retry of a mail the mail service did not take;
     * doubles with every attempt up to `mailRetryLimit`, at least the
     * `Retry-After` of the mail service, never past the expiry of the mail.
     */
    mailRetry: durationSchema.prefault("5s"),
    /** Longest delay between two attempts of a mail. */
    mailRetryLimit: durationSchema.prefault("1h"),
    /** Pause of the mail worker when no mail was due. */
    mailPoll: durationSchema.prefault("1s"),
    /** How long a mail without a credential (welcome, reminder of deletions) waits in the queue at most. */
    mailExpiry: durationSchema.prefault("7d"),
    /** How long the previous secret keeps signing after a rotation. */
    webhookSecretOverlap: durationSchema.prefault("24h"),
    /** Removed: nothing expires by itself any more. */
    licenseSweep: z
      .never({ error: "platform.durations.licenseSweep is gone: nothing expires by itself any more." })
      .optional(),
    /** How long deliveries are kept and listed. */
    webhookRetention: durationSchema.prefault("30d"),
    /** Interval of the keep-alive comment on open event streams. */
    eventStreamHeartbeat: durationSchema.prefault("25s"),
    /**
     * How long a client certificate of a tenant is valid that the platform
     * signs for the gateway; the gateway renews it after two thirds.
     */
    tenantClientCertificate: durationSchema.prefault("1d"),
    /** How long a signing key signs before the next one takes over. */
    signingKeyRotation: durationSchema.prefault("30d"),
    /** `max-age` of the JWKS; a key is published twice this long before it signs and after it stopped. */
    jwksMaxAge: durationSchema.prefault("5m"),
    /** How often the manifests of the products are fetched again; one that could not be fetched yet or does not fit is read again within seconds. */
    manifestRefresh: durationSchema.prefault("1m"),
    /** How long fetching one product manifest may take. */
    manifestTimeout: durationSchema.prefault("5s"),
    /** How long a secret source has to answer. */
    secretSourceTimeout: durationSchema.prefault("10s"),
    /** How long a value read from a secret source is used from memory. */
    secretSourceCache: durationSchema.prefault("60s"),
    /** How long it is still used while the source cannot be reached. */
    secretSourceStale: durationSchema.prefault("15m"),
  })
  .prefault({});
