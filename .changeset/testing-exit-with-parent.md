---
"@fundusstack/testing": patch
---

A service that `startServiceProcess` started ends by itself once the process that started it is gone. A test run that was killed left its services running, and they kept dialling the ports of the run, which `findFreePort` hands to the next run.
