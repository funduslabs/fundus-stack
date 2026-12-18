---
"@fundusstack/service-gateway": minor
"@fundusstack/service-platform": patch
---

Breaking configuration of `service-gateway`: `wayOut.blockPrivateNetworks` is `wayOut.shouldBlockPrivateNetworks`, in `gateway.config.yaml` and in the Helm values of the chart (07 Code style § 7.6 (3): booleans of our own configuration start with `is`, `has`, `can` or `should`). Rename the key when upgrading. The code follows § 7.6 and § 7.7: interfaces are `I<Name>`, arguments `I<Function>Args`, booleans start with `is`, `has` or `should`.
