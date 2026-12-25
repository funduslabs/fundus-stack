---
"@fundusstack/service-platform": minor
"@fundusstack/app-platform": minor
"@fundusstack/core": minor
---

Nobody can use up the mails of an installation, or lock somebody else out, by asking for sign-in codes of an address they know,
and the people in a demo cannot use them up either.

- Within the pause after a mail with a code, a further sign-in of the address causes no mail and takes the code that is out,
  so its owner can sign in with it in any browser, once. The pauses grow from `platform.durations.signInCodeResend` (30 s) up
  to the new `platform.durations.signInCodePauseLimit` (10 minutes, with which nobody waits).
- The new `platform.rateLimits.signInCodesPerDay` limits the codes in 24 hours to users in browsers that never signed in with
  their address, over the whole installation. It is off by default and meant for a mail service with a daily allowance.
- The new `platform.rateLimits.invitationsPerDay` limits the invitations and welcome mails the people of one tenant send in 24
  hours (`429` with the new error code `mail_limit_reached`), `platform.rateLimits.demoMailsPerDay` all mails those in one demo
  cause, their sign-in codes included, and `platform.rateLimits.allDemosMailsPerDay` those of all demos together. All are off by
  default.
- When no code can be sent for longer than a minute, the sign-in says so and from when it can.
- A browser that signed in with the address in the last 30 days has pauses and limits of its own. It gets the new cookie
  `fundus_known_browser`, which names nobody and ends with the sign-out.
- `platform.rateLimits.signInsPerAddress` counts per address and client network, and four times as many per address over all
  networks. The default of `platform.durations.signInAddressWindow` is 1 hour instead of 10 minutes.
- New metric `fundus_platform_sign_in_refusals_total{limit}`, and in the chart `service-platform` the alert
  `FundusSignInCodesUsedUp`.

Tests that sign the same address in repeatedly and wait for a new mail each time need `signInCodeResend: 1s` and
`signInCodePauseLimit: 1s`, and a higher `signInsPerAddress`.
