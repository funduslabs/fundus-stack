---
"@fundusstack/service-gateway": minor
---

`service-gateway` serves the host page (`FUN-157`, part B): with the new `appPlatformUrl`, every `GET` and `HEAD` at a
tenant's address outside the API, the module files and the services' own paths goes to the image of `app-platform`.
The gateway sets the Content Security Policy with a fresh style nonce, `no-store` and the security headers of the
page, and the browser cookie for the sign-in API. A user with an active local module gets its address, with its
WebSocket, in the policy; no other user of the tenant does. Without `appPlatformUrl` the host page still comes from
`service-platform`.
