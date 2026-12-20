---
"@fundusstack/server": minor
---

The span and the `http.server.request.duration` of a request carry `server.port`, the local port the request arrived on (`server_port` on the Prometheus endpoint). A service with more than one server, such as `service-gateway` with its way out, can now tell their requests apart: until now the `502`s of way-out calls to unreachable targets were counted together with the `502`s of the public port.
