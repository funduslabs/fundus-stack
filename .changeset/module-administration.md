---
"@fundusstack/app-platform": minor
---

The administration of modules, `/organization/modules` (`platform.manage_modules`): every module of the organization
in registration order with its source, slug, version and state; registering, changing, switching off and removing
customer modules, with the platform's refusals at the slug and the URL; a confirmation of the module's risk before
every registration and change of the URL; a link to the certificate authority its server must trust; and live
warnings from the host's own checks (a defective module with its reason, a plugin for a version that is not offered,
an extension point for one plugin that several modules want). The warnings stay in the browser.
