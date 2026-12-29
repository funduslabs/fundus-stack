# Extension points and events of the host

What `app-platform`, the host of every Fundus module, offers modules to build on: the extension points it owns,
the extension points it provides plugins for, and the events it emits, accepts and listens to. The API to use them
is `@fundusstack/module-sdk` ([README](../packages/module-sdk/README.md)).

## How the host loads modules

1. After sign-in the host reads the modules of the tenant (`GET /api/platform/v1/organization/modules`), in the
   order of the platform's list: first the modules of the installation, then the customer modules in the order of
   their registration.
2. It loads every module's `./module` in parallel from `/_modules/<slug>/mf-manifest.json` on the tenant's own
   origin, never from the module's server.
3. It checks each configuration (the checks of `module-sdk/host`): a module that fails a check is **defective**
   and completely off; one that does not arrive within 10 s or fails to load is **unavailable**. Neither stops the
   host or another module.
4. A full-page loading screen waits for the modules for at most 3 s. A module that arrives later adds its plugins
   when it arrives. A page of a module opened directly waits only for that module, and says when it is
   unavailable or defective.
5. Whether a module and each of its plugins is active for the user is decided by its `isEnabled`. The host runs it
   again when the user's permissions change, without loading the page again.
6. A module that is registered, changed or removed takes effect on the next page load; the host shows a hint to
   reload. A plugin whose file is gone after an update of its module offers to reload. Signing out and another
   user or tenant load the page again.

## Extension points the host owns

| ID                                        | Version | Kind        | Multiple | A plugin provides                                                                                                  |
| ----------------------------------------- | ------- | ----------- | -------- | ------------------------------------------------------------------------------------------------------------------ |
| `platform.routes`                         | 1       | `value`     | yes      | `load` with `(parentRoute) => routes`: the module's pages, mounted below `/<slug>`                                 |
| `platform.navigation.items`               | 1       | `meta`      | yes      | `label` (`en`, `de`), `icon` of the UI kit, `path` below `/<slug>`: a sidebar entry                                |
| `platform.command-menu.commands`          | 1       | `meta`      | yes      | `label`, `icon`, `path` below `/<slug>`, optional `action` and `keywords`                                          |
| `platform.home.widgets`                   | 1       | `component` | yes      | `load` with a card on the home page, without props                                                                 |
| `platform.organization.pages`             | 1       | `component` | yes      | `label` (`en`, `de`), `icon`, `path` (one segment below `/organization`), optional `count`, and `load` with a page |
| `platform.organization-settings.sections` | 1       | `component` | yes      | `title`, optional `description` (`en`, `de`) and `load` with a section of the product settings, without props      |
| `platform.url-sources`                    | 1       | `value`     | yes      | `title` (`en`, `de`), optional `isClientCertificateRequired`, and `load` with a function that loads addresses      |
| `platform.tours`                          | 1       | `meta`      | yes      | `title`, `description` (`en`, `de`), `path` below `/<slug>`, optional `action`: a guided tour                      |
| `platform.support`                        | 1       | `component` | no       | `load` with the help of the installation, on the page `/support` and in a dialog                                   |
| `platform.usage-receivers`                | 1       | `value`     | yes      | `load` with a receiver of the usage events: views of pages, flows and errors of the interface                      |
| `platform.sign-in-questions`              | 1       | `component` | yes      | `load` with a component that shows a `SignInQuestion` while it has something to ask, without props                 |
| `platform.account.sections`               | 1       | `component` | yes      | `title`, optional `description` (`en`, `de`) and `load` with a section of the profile, without props               |

- A module that has an enabled plugin of `platform.routes` is listed in the product switcher and on the home page,
  under the name of its registration. Its navigation items are its sidebar group and its pages in the command
  menu.
- A command opens its `path`, with `?action=<action>` when it has one; the page answers it with
  `useRequestedAction(action, onRequest)`.
- A page of a module that is not enabled for the user is not found. An address below `/<slug>` that none of its
  pages has is not found either.
- A home widget or an organization settings section that fails to load or crashes shows a message with a button to
  reload in its own place.
- A page of `platform.organization.pages` is at `/organization<path>`, in the section "Platform" of the organization's
  sidebar and in the command menu. A page of the host at the same path wins, then the first module in the order of the
  list. The page gets `platformVersion` and `failedModules`, the slugs of the modules the console could not load. With
  `count: "products"` its entry shows how many products are enabled. Without a plugin the section is hidden.
- The page "Product Settings" shows the organization settings sections of all modules below each other, each under its
  `title` and `description`. The sidebar has a sub-item for each module that scrolls to its sections, and the address follows the module
  in view. Without a section the entry is hidden. A section that needs a permission sets `isEnabled`; the module's
  service still checks it.
- The addresses of `platform.url-sources` can be chosen wherever the URL of a customer's system is entered with
  `UrlField`: the URL of a secret source, a customer service, a customer module and a webhook, and the forms of
  modules that use the field. The value stays a plain URL. Without a plugin these fields are plain URL inputs. What a
  source loads: [The URL field](../packages/module-sdk/README.md#the-url-field).
- An address of a source with `isClientCertificateRequired` switches the client certificate of a secret source on and
  locks it.
- Tours are offered only while the demo mode is active. The host asks the owner of a demo once, on the home page, whether they want
  the first tour, and lists every tour in the user menu and the command menu, for invited colleagues too. Without a plugin, for every
  other tenant and while the mode is unknown nothing of a tour is visible. A start opens `path`, with `?action=<action>` when there is
  one; the steps, continuing and starting again belong to the module ([Tours](../packages/module-sdk/README.md#tours)).
- The plugin of `platform.support` is the help of the installation: the host shows it on the page `/support`, for every user, and in
  a dialog above any other page, which the user menu, the command menu, every `SupportButton` and an address with
  `?support=open` open. Without a plugin there is no page and no dialog: the menus and every `SupportButton` are the link
  `platform.support.contactUrl` of the configuration, and without both there is no help
  ([Support](../packages/module-sdk/README.md#support)).
- The receivers of `platform.usage-receivers` get the usage events of the console. The host reports every page (`page_viewed`, with
  the pattern of its route), every page and plugin that crashes (`interface_error`, without the message) and how these flows of its own
  start and end: `invite_user`, `create_team`, `create_role`, `assign_access`, `add_identity_provider`, `create_service_account`,
  `create_webhook`, `create_secret`, `add_secret_source`, `register_customer_service` and `register_customer_module`. Modules add
  their flows. Without a receiver nothing is collected ([Usage events](../packages/module-sdk/README.md#usage-events)). A module that
  may listen only after a person agreed loads a function that connects its receiver then.
- The plugins of `platform.sign-in-questions` ask the person who signed in something, on every page of the console, in a dialog that
  leaves the page usable. One question shows at a time, in the order in which they are ready; the question for a tour comes before all of them.
  Whether to ask is up to the plugin, which renders nothing otherwise. Closing the dialog is no answer: the plugin may ask again at the next page
  load. A plugin that loads, is slow or fails is not visible and holds up neither the console nor another question
  ([Questions after the sign-in](../packages/module-sdk/README.md#questions-after-the-sign-in)).
- The page "Profile" (`/account/profile`) shows the sections of `platform.account.sections` below those of the host, each under its
  `title` and `description`: what a person decides only for themselves. A section that fails says so in its own place.

The host provides no plugins for extension points of other owners.

## Events

The host emits and accepts no browser events yet.

It listens to these server events of the realtime channel, and then checks the user's access at once:

| Event type                                                                   | Then                                              |
| ---------------------------------------------------------------------------- | ------------------------------------------------- |
| `platform.product.*`, `platform.customer_module.*`                           | A hint to reload when the list of modules changed |
| `platform.permission.*assigned`, `platform.role.*`, `platform.team.member_*` | `isEnabled` runs again with the new permissions   |
| `platform.session.revoked`                                                   | The page loads again                              |

The same check also runs every minute while the page is visible, because events do not reach every user whose
access changed.
