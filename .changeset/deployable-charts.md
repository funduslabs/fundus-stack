---
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
"@fundusstack/app-platform": minor
---

**Breaking:** every deployable has a Helm chart of its own, `oci://ghcr.io/funduslabs/charts/service-platform`, `…/service-gateway` and `…/app-platform`, each at the version of its deployable. The platform chart `fundus-platform` includes all three. Its Ingress names only the gateway's Service, NetworkPolicies close `service-platform` and `app-platform`, each deployable runs two replicas with a PodDisruptionBudget and probes, and mutual TLS with cert-manager is on by default.

- The platform's values move under `service-platform:` (`image`, `replicaCount`, `config`, `products`, `internalSubscribers`, `extraEnv`, …). A product chart registers its product as `fundus-platform.service-platform.products.<slug>`.
- `secrets.existingSecret` is now `global.fundus.secretName`, and `mtls.*` is now `global.fundus.mtls.*`.
- `global.fundus.clusterNetworks` is required: the networks the gateway's way out never reaches. The way out is always on, and the event stream idle limit is set (`service-gateway.durations.eventStreamIdleTimeout`, 75 s).
- From outside, reach `<release>-service-gateway`, not `<release>-fundus-platform`.
- `service-gateway` gets `config:check` for a rendered `fundus.config.yaml`.
