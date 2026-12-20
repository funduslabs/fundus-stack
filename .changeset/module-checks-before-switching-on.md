---
"@fundusstack/app-platform": minor
---

The administration of modules checks a customer module before it switches it on. Registering a module, or changing its URL, saves it switched off; the admin's browser then loads it from the module proxy's path for checks (`/_modules/_check/<slug>/…`) and runs the host's checks, together with the modules on the page. A module that passed is switched on; a defective one, or one that cannot be loaded, stays off. Its page shows the result of each step, the reason of a failure and the conflicts with other modules. "Switch on" runs the same checks first. Nothing about the checks is sent to a service.
