---
"@fundusstack/service-platform": patch
---

A service of the installation holds its own permissions in `POST /authz/evaluations` and `POST /authz/subject-evaluations` in every organisation that has it enabled, on the resources of that organisation. Before, every check about it was answered with "not allowed". An unknown type or permission in such a check is now `400`, as for everybody else.
