---
"@fundusstack/service-platform": minor
---

`secrets` have the relationship `updatedBy`, who changed the value or the description last. `GET /secret-sources/{secretSourceId}/secret-entries` browses a secret source before a folder is backed by it. `GET /secret-bindings` takes `filter[reference]`, which also finds the bindings of a secret of a source.
