---
"@fundusstack/service-platform": minor
---

The bundled Valkey of the fundus-platform chart has no default user any more. The platform and the gateway sign in as
the ACL user `platform` (the generated `valkey-url` names it), and `valkey.users` adds an ACL user per further service:
its password from a Secret, a key pattern `<prefix>:*`, no pub/sub channel and the commands it lists after `-@all`.
`valkey.clientPodLabels` lets those services' pods through the NetworkPolicy. Evaluation installs upgraded from 0.61 or
earlier restart the platform and the gateway if their images do not change.
