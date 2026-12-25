import { z } from "zod";

/** Limits the platform counts itself; every request is limited by `service-gateway` (`gateway.rateLimits`). */
export const rateLimitsConfigSchema = z
  .object({
    /** Removed: `service-gateway` limits every request. */
    requestsPerClient: z
      .never({
        error:
          "platform.rateLimits.requestsPerClient is gone: service-gateway limits every request, set gateway.rateLimits.perClient.",
      })
      .optional(),
    /**
     * Sign-ins started per email address and client network within
     * `durations.signInAddressWindow`; four times as many over all networks,
     * and for browsers that signed in with the address before.
     */
    signInsPerAddress: z.number().int().positive().default(5),
    /**
     * Sign-in codes mailed in 24 hours for browsers that did not sign in with
     * their address before, over the whole installation; none unless set. For
     * a mail service with a daily allowance: what is above it is kept for known
     * browsers, operators and every other mail.
     */
    signInCodesPerDay: z.number().int().positive().optional(),
    /**
     * Invitations, also sent again, and welcome mails the people of one tenant
     * send in 24 hours; none unless set.
     */
    invitationsPerDay: z.number().int().positive().optional(),
    /**
     * Mails the people in one demo cause in 24 hours: invitations, welcome
     * mails and their sign-in codes in known browsers; none unless set. Above
     * `invitationsPerDay`, so that codes are left for them.
     */
    demoMailsPerDay: z.number().int().positive().optional(),
    /** The same mails of all demos together in 24 hours; none unless set. */
    allDemosMailsPerDay: z.number().int().positive().optional(),
  })
  .prefault({});
