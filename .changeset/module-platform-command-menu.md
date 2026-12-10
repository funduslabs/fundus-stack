---
"@funduslabs/module-platform": minor
---

The console has a command menu: the search in the middle of a new bar across the top of the console, or ⌘K or Ctrl+K anywhere, opens it. The product switcher moved from the top of the sidebar to the left of that bar (replacing the tenant and product in the header above the page), next to a new organization menu with the organization's pages, which the sidebar now shows only below `/organization`; the user menu from the foot of the sidebar to its right, as an avatar. It goes to every page of the sidebar (the products' navigation included), searches the platform for users, teams, roles, service accounts, applications and webhooks and opens what it finds, runs the platform's actions (invite user, create team, role, service account or webhook) and the products' `commands`, and offers the account (my applications, sign out). It shows only what the user's permissions allow and speaks English and German.

An action opens its page with `?action=<action>` and the page opens its dialog: `?action=invite` on the users page, `?action=create` on the teams, roles, service accounts and webhooks pages. `?search=<text>` fills the search of the applications page. Every such address has a route story.
