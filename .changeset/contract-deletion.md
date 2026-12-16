---
"@fundusstack/testing": minor
---

The contract suite has the feature `deletion`, with the option `deletion`: a service deletes all it holds of a tenant
when the platform asks for it, confirms it, and deletes nothing when the platform does not ask. The fake platform
starts, confirms and finishes deletions (`startDeletion`, `deletionConfirmedAt`, `finishDeletion`).
