---
"@fundusstack/service-platform": minor
---

The secret store: folders (`/secret-folders`), secrets (`/secrets`) and rights on folders (`/secret-folders/{secretFolderId}/secret-folder-grants`) that reach everything below. Values are encrypted with a data key each under the key of the tenant and never returned, except by `POST /secrets/{id}/reveal` to a person with the right `reveal`. The new permission `platform.manage_secrets`, which admins hold, includes every right but `reveal`; admins of existing organizations get it with a migration. Events `platform.secret.*` and `platform.secret_folder.*` carry an HMAC of the value, never the value. `platform.secrets.maxEntriesPerTenant` limits the folders and secrets of an organization (10 000).

The slugs `secret`, `secret-binding`, `secret-folder`, `secret-source` and `secrets` are reserved: a product cannot have them.
