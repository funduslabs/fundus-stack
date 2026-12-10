---
"@funduslabs/manifest": minor
---

New optional member `commands`: at most 20 entries `{ id, label, path, action?, icon, keywords?, permission? }` of the host's command menu (⌘K), such as "Create notebook". Choosing one opens `/<slug><path>`, with `?action=<action>` when given. Ids are unique and a permission must be `use` or declared. New type `ManifestCommand`. A manifest that uses `commands` needs a platform that knows the member.
