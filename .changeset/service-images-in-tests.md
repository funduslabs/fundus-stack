---
"@fundusstack/testing": minor
---

Service tests can start the service from its image, as policy 06 § 6.3 (1) asks: `buildServiceImage` builds it from its Dockerfile once per run and `removeServiceImage` removes it again, `startServiceContainer` starts it on the run's network with its files copied in and its ports published on the same host ports, and `runServiceCommand` runs a command in a container of the image. `startPostgres`, `startSpiceDb`, `startValkey`, `startMailpit` and `startVault` take a `network`, join it under their names and name that address in the endpoint (`network…`); `startPostgres` also waits until its published port answers.
