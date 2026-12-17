---
"@fundusstack/app-platform": minor
---

Show in-app notifications in the top bar: a bell with the number of unread notifications opens their list, newest
first, ten at a time with "Show older", in the user's language. A notification's title opens the page it is about and
marks it as read; one or all can be marked as read. The list follows `platform.notification.created` on the realtime
channel and reads again whenever the page becomes visible, since the channel may lose an announcement. Loading, empty
and error states show in the list.
