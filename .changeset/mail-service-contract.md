---
"@fundusstack/mail": minor
---

New package `@fundusstack/mail` (`FUN-417`): the open contract of the mail service through which the platform hands
over its system mails, `mailService.v1.json` (version 1.0.0), with what both sides share. `createMailServiceClient`
is the signed client of the platform (`status`, `send`); `receiveMail` and `verifyMailServiceRequest` check a request
as a mail service must (Standard Webhooks signature within 5 minutes, the document, `data.id` equal to `webhook-id`,
the expiry); `isMailExpired`, `mailSchema`, `MAIL_KINDS` and `MAIL_SERVICE_STATUS` complete it. The guide
`.docs/mail-service.md` explains the contract to everyone who writes a mail service.
