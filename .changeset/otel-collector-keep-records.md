---
"@fundusstack/testing": minor
---

`startOtelCollector` takes `shouldKeepRecords`. With `false` it keeps none of the spans and metric points it receives. A run that shares the collector between workers, which each follow their own receiver with `followOtelCollector`, passes it: the process that started the collector kept every record of the run and ran out of heap on long runs.
