---
"@fundusstack/service-platform": minor
---

Secret sources: an organization registers a system of its own that serves the contract `secretSource.v1.json` (`/secret-sources`, with `POST /secret-sources/{id}/test`), and backs a folder of the secret store with it (`source` and `sourcePath` of `secret-folders`). The platform browses it on demand (`/secret-folders/{secretFolderId}/secret-entries`, `GET /secrets?filter[path]=…`), reveals its values (`POST /secret-folders/{id}/reveal`) and resolves them for bound services, with values in memory only (`durations.secretSourceCache`, `durations.secretSourceStale`). `platform.secretSources` limits the hosts tenants may register and lists integrations inside the cluster. Events `platform.secret_source.created`, `.updated` and `.deleted`.
