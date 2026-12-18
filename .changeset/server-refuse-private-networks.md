---
"@fundusstack/server": minor
---

`createWayOutFetch` takes `refusePrivateNetworks`: the gateway then refuses all private networks for that call and presents no client certificate of the tenant, for a URL someone without an account entered. `WAY_OUT_HEADERS.privateNetworks` names its header, `x-fundus-private-networks`.
