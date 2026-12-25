---
"@fundusstack/service-platform": minor
---

`platform.privacy` is a new optional section: the address of the privacy notice (`noticeUrls`) and who is responsible
(`controller`), each in English and German. With it every mail of a demo links the notice below it, in HTML and plain
text and in the language of the mail, and says who is responsible; an invitation to a demo also says that the address
came from the person who invited and what it is used for. `scope: all` links the notice in every mail of the
installation. `GET /auth/sign-in-methods` has it as `privacyNoticeUrls`. Without the section the mails are as before.
