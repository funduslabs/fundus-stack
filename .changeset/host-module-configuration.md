---
"@fundusstack/app-platform": minor
---

The host loads every module of the tenant by its module configuration instead of the `./routes` of the products a
user may use.

- It reads the modules of the tenant (`GET /organization/modules`) and loads each `./module` in parallel from
  `/_modules/<slug>/mf-manifest.json`. Every configuration is checked with the checks of `module-sdk/host`; a module
  that fails a check is defective and off, one that does not arrive within 10 s or fails to load is unavailable.
  Neither stops the host or another module; the states, reasons and problems are kept for the administration
  instead of being logged.
- A full-page loading screen waits for the modules for at most 3 s; a module that arrives later adds its pages and
  plugins then. A page of a module opened directly waits only for that module and says when it is unavailable or
  defective.
- Pages, navigation, the commands of the command menu and the home widgets come from the plugins of
  `platform.routes`, `platform.navigation.items`, `platform.command-menu.commands` and `platform.home.widgets`.
  `PluginSlot` and the reading of navigation, commands and slot fills of the products are removed.
- Changed permissions run `isEnabled` again and update the navigation and the pages without loading the page again.
  A changed list of modules shows a hint to reload; a plugin that fails to load offers to reload. Another user or
  tenant, an ended session and signing out still load the page again.
- The extension points and events of the host are documented in `.docs/host-extension-points-and-events.md`.
