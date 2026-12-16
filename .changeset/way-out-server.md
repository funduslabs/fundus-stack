---
"@fundusstack/server": minor
---

`createWayOutFetch` calls a URL that a tenant entered through the way out of `service-gateway`, with
`WAY_OUT_AUDIENCE` and `WAY_OUT_HEADERS`. The address guard also refuses the cloud metadata services outside
link-local (`fd20:ce::254`, `100.100.100.200`, `192.0.0.192`, `168.63.129.16`) and reads IPv4-translated addresses
(`::ffff:0:a.b.c.d`) as IPv4. `readBearerToken` can read `Proxy-Authorization`.
