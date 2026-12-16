---
"@fundusstack/service-gateway": minor
---

The way out for calls to URLs that tenants entered (FUN-191): with `gateway.wayOut` the gateway listens on a second
port, where the services of the installation call such URLs with a JWT for `audience=gateway`. It refuses loopback,
metadata, cluster and blocked networks on the address it connects to, follows no redirect, presents the tenant's
client certificate and logs the host. Without the setting nothing changes; the Compose setup sets it, so run
`./generate-certificates.sh` again for the gateway's server certificate.
