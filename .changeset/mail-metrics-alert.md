---
"@fundusstack/service-platform": minor
---

Measure the mail queue, alert on it and check the mail service with a test mail. The platform's `/metrics` shows the
waiting mails and the age of the oldest by kind (`fundus_platform_mail_queue_size`,
`fundus_platform_mail_queue_oldest_age`, `0` once the queue is empty), counts the mails that left the queue by kind and
outcome (`fundus_platform_mail_outcomes_total`: `handed_over`, `refused`, `expired`, `unreadable`) and the failed
attempts (`fundus_platform_mail_attempt_failures_total`), and measures the time from the queue to the hand-over
(`fundus_platform_mail_handover_duration`). A mail refused, expired or unreadable is now logged at the level `error`, by
its id and kind. The chart has an optional PrometheusRule (`metrics.prometheusRule.enabled`) with the alerts
`FundusMailQueueLagging`, which fires about 4 minutes after a sign-in code was written while the mail service does not
take it, and `FundusMailsLost`. The new server command `send-test-mail <email>` sends a test mail straight to the mail
service and tells apart a wrong address, a wrong secret, a mail service that cannot take mails now and a refused mail.
