---
"@fundusstack/testing": minor
---

A feature run can share its infrastructure between workers: every container starter takes a `name` on the network, `startPostgres` takes `maxConnections`, `startOtelCollector` takes `receivers` (one OTLP receiver per worker, each marking its exports), `followOtelCollector` reads one receiver's exports from the collector's log in any process, and `followContainerLines` follows the stdout of a running container. `startMailpit`'s `name` moved to the shared input.
