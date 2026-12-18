---
"@fundusstack/server": patch
"@fundusstack/service-platform": patch
"@fundusstack/service-gateway": patch
---

`http.trustedProxies` accepts networks in CIDR notation (`10.0.0.0/8`) next to single addresses. The Helm chart already passes the cluster's networks there; until now only an exact address matched, so the client address and scheme behind the gateway were those of the gateway's pod.
