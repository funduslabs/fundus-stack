---
"@fundusstack/service-platform": minor
---

Services use the secrets of the secret store. `secret-bindings` binds a secret to a service, for an object of the service or for a secret its manifest declares (`declaredSecrets` of products and customer services lists them), and `POST /secret-resolutions` returns the values bound to the calling service account in `meta.secret`. A secret or folder in use cannot be deleted: 409 `secret_in_use` lists the consumers in `meta.consumers`. Events `platform.secret_binding.created` and `.deleted`.
