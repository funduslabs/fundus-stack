---
"@funduslabs/service-platform": minor
"@funduslabs/authz": minor
"@funduslabs/platform-sdk": minor
"@funduslabs/testing": minor
"@funduslabs/manifest": patch
"@funduslabs/module-sdk": patch
"@funduslabs/module-platform": patch
---

Permission ids are `<slug>.<name>` (`mcp-gateway.use`, before `mcp_gateway.use`), and the `namespace` of a permission is the slug. SpiceDB names are unchanged (`mcp_gateway_use`); `@funduslabs/authz` translates with `spiceDbPermissionNameOf`, and stored roles and assignments are migrated. Evaluations accept ids besides SpiceDB names. New platform permissions, held by owners only until assigned: `platform.manage_modules`, `platform.develop_modules` and `platform.manage_services`.
