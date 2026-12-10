---
"@funduslabs/ui": minor
"@funduslabs/module-platform": patch
---

Avatars are always green. `PageHeader` takes `back`, a link to the parent page shown above the breadcrumb, and every detail page of the console has one. On narrow screens the top bar's command menu trigger is an icon, the organization shows only its avatar and the product name shrinks; on wider ones the search moves aside instead of being squeezed when the start needs the room. The mobile navigation drawer has a visible title and a close button (`navigationTitle`, `labels.closeNavigation`, `useInAppShellDrawer`), and the console's sidebar leaves out its back link there. The user menu lists only its options. Names of users, teams, service accounts, roles and permissions in tables link to their pages.
