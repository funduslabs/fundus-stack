---
"@fundusstack/service-platform": patch
---

Replicas that start together no longer hold each other up while they bring the operators of SpiceDB in line. A replica that finds operator changes another replica queued and has not applied yet waits for them before it reads SpiceDB, so it does not queue them a second time. At the start, a replica waits for the relationship changes of the operators and of each tenant's products as long as the queue gets shorter, instead of giving up after two seconds and repeating the whole start step. Under load, two replicas without operators could take longer than 30 seconds to become ready.
