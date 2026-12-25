---
"@fundusstack/service-platform": minor
"@fundusstack/app-platform": minor
"@fundusstack/core": minor
---

Strangers can no longer use up the mails of an installation by asking for sign-in codes of addresses they know, nor lock a
person out of a browser they signed in with before. The people in a demo cannot use the mails up either.

- Within the pause after a mail with a code, a further sign-in of the address causes no mail and takes the code that is out,
  so its owner can sign in with it in any browser, once. The pauses grow from `platform.durations.signInCodeResend` (30 s) up
  to the new `platform.durations.signInCodePauseLimit` (10 minutes, with which nobody waits). `resendAvailableAt` says when the
  next mail can go out.
- The new `platform.rateLimits.signInCodesPerDay` limits the codes in 24 hours to users in browsers that never signed in with
  their address, over the whole installation. It is off by default and meant for a mail service with a daily allowance. Beyond
  it the sign-in answers as usual and sends nothing, because a refusal would tell which addresses have an account; the code
  screen of `LoginScreen` tells everybody after a minute what to do when no email came.
- The new `platform.rateLimits.invitationsPerDay` limits the invitations and welcome mails the people of one tenant send in 24
  hours (`429` with the new error code `mail_limit_reached`), `platform.rateLimits.demoMailsPerDay` all mails those in one demo
  cause, their sign-in codes included, and `platform.rateLimits.allDemosMailsPerDay` those of all demos together. All are off by
  default.
- A browser that signed in with the address in the last 30 days has pauses and limits of its own. It gets the new cookie
  `fundus_known_browser`, which names nobody and ends with the sign-out, when the session is revoked and, in a demo, with the
  demo. The addresses are counted under a keyed hash.
- When a sign-in is refused for longer than a minute, the page says from when it is possible again.
- New metric `fundus_platform_sign_in_refusals_total{limit}`, and in the chart `service-platform` the alert
  `FundusSignInCodesUsedUp`.

**Changed default:** `platform.durations.signInAddressWindow` is 1 hour instead of 10 minutes, and
`platform.rateLimits.signInsPerAddress` (5) counts per address and client network, four times as many over all networks. So a
sixth sign-in with one address from one network in a browser that is not known waits up to an hour. Somebody with four or more
networks can still keep an address out of such browsers.

**Check `gateway.http.trustedProxies`:** behind an Ingress or load balancer that is not listed there, all clients count as one
network, and 5 requests of a stranger keep an address out of new browsers for an hour.

Tests that sign the same address in repeatedly and wait for a new mail each time need `signInCodeResend: 1s` and
`signInCodePauseLimit: 1s`, and a higher `signInsPerAddress`.
