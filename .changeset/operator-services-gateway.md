---
"@fundusstack/service-gateway": minor
---

On the operator address the gateway forwards `/api/<slug>/…` to a service of the operators (`platform.operatorServices` of the platform): it exchanges the operator's session, and nothing else, for the operator's JWT with `aud` the slug, asks the platform to admit the call and forwards it to the address the admission names. A slug the platform does not list, a customer service and a gateway route stay `404` there.
