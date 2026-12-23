---
"@fundusstack/service-platform": minor
---

Encrypted mail queue (`FUN-418`). With the new setting `platform.mail.service` (`url`, `secret`) the platform writes
every mail (sign-in codes, invitations, owner invitations, welcome mails, deletion reminders) into the table
`mail_message` in the same transaction as its change, with recipient, subject and text encrypted with the data key of
the tenant (of the installation for mails to operators), and the worker `mailDelivery` hands it to the mail service by
the contract of `@fundusstack/mail`: signed, over HTTPS (HTTP only inside the installation), retried after
`durations.mailRetry` (5 s) doubled up to `durations.mailRetryLimit` (1 h) and never sooner than `Retry-After`, until
the mail service takes or refuses it or the mail expires (`durations.mailExpiry`, 7 days, for mails without a code or
link). A newer sign-in code or invitation replaces the one still waiting; deleting a user, an invitation or an operator
deletes their waiting mails; a sign-in of an unknown address takes as long as one of a known address. New durations:
`mailTimeout`, `mailRetry`, `mailRetryLimit`, `mailPoll`, `mailExpiry`. Without `platform.mail.service` mail still
goes to `platform.mail.smtp` as before.
