---
"@fundusstack/app-platform": minor
---

The secrets of the organization, `/secrets`: a browser of folders with a breadcrumb, a table and a search in every folder, folders of the internal store or backed by a secret source, whose paths are navigated live, and who has which right on a folder. `/secrets?reference=secret://…`, where `SecretField` links to, opens one secret: its facts, its value on demand for whoever may reveal it (it hides after 30 seconds and is kept in no cache), "Replace value", the services that use it, and its deletion, which lists the services that block it.
