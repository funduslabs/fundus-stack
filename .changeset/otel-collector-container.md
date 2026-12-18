---
"@fundusstack/testing": minor
---

`startOtelCollector` starts the OpenTelemetry Collector (policy 06 § 6.3 (9)) with an OTLP/HTTP receiver, optionally on the run's network, and keeps the spans and metric data points a service exports (`spans()`, `metricPoints()`, `clear()`), read from the collector's file exporter on stdout. `containerImages` pins the collector image and the Node.js image for servers of a test's own.
