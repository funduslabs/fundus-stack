---
"@fundusstack/service-platform": minor
---

System mails in HTML and plain text, in English and German (`FUN-420`). The sign-in code, the invitation, the welcome
mail and the reminder of deletions have one fixed Fundus design in HTML (tables and inline styles for Outlook, narrower
on phones, the dark colours where the mail program follows dark mode, no image, font or pixel loaded from outside) and
the same content as plain text; both go to the mail service and over SMTP. The sign-in code stands large on its own.
A mail is written in the language the user chose, else in the default language of the organization; an invitation in
the organization's. Operators belong to no organization: the new setting `platform.mail.operatorLanguage` (`en` or
`de`, default `en`) sets the language of their sign-in codes and reminders. Every name people enter is escaped in the
HTML. The welcome mail's link now takes `publicScheme` like the invitation's, instead of always `https`. The English
subjects stay as they were; the German ones are new.
