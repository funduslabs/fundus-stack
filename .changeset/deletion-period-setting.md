---
"@fundusstack/service-platform": minor
---

New setting `platform.durations.deletionPeriod` (default `30d`): the grace period before a final deletion, i.e. how
long a tenant stays marked for deletion, and the data of a disabled product is kept, before an operator can start the
final deletion. It was fixed at 30 days. Until the period is over a deletion can be undone, so a shorter period in
production leaves less time to undo one.
