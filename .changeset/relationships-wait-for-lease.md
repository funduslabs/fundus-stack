---
"@fundusstack/events-server": patch
---

`applyQueuedRelationships` waits for a relationship change that another replica holds until that replica has delivered it or its lease has run out, and then claims it itself, instead of giving up after two seconds. Before, a request whose own changes queued behind one that a busy dispatcher held, for example in a batch behind slow events, answered without them, and the caller's next request was refused.
