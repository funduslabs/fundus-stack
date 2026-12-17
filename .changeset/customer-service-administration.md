---
"@fundusstack/service-platform": minor
---

The administration of customer services (`FUN-206`). A customer service has a `name` for the administration
(`POST`, the slug when left out, and `PATCH /organization/customer-services`; migration `0034` names the existing ones
by their slug). The URL of a customer service or customer module whose host is a loopback, link-local or metadata IP
address is refused at registration with `422`, as for webhook endpoints (`FUN-293`); the gateway still checks every
address it dials. `GET /organization/certificate-authority` shows the members of an organization the certificate of
its own authority, which the servers of its customer services and modules trust: the PEM, subject, SHA-256
fingerprint and validity, never its private key.
