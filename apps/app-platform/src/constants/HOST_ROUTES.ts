import { applicationsRoute } from "../routes/applicationsRoute.tsx";
import { certificateAuthorityRoute } from "../routes/certificateAuthorityRoute.tsx";
import { customerModuleRoute } from "../routes/customerModuleRoute.tsx";
import { customerServiceRoute } from "../routes/customerServiceRoute.tsx";
import { customerServicesRoute } from "../routes/customerServicesRoute.tsx";
import { homeRoute } from "../routes/homeRoute.tsx";
import { identityProviderRoute } from "../routes/identityProviderRoute.tsx";
import { identityProvidersRoute } from "../routes/identityProvidersRoute.tsx";
import { modulesRoute } from "../routes/modulesRoute.tsx";
import { myApplicationsRoute } from "../routes/myApplicationsRoute.tsx";
import { organizationPluginPageRoute } from "../routes/organizationPluginPageRoute.tsx";
import { organizationSettingsRoute } from "../routes/organizationSettingsRoute.tsx";
import { permissionRoute } from "../routes/permissionRoute.tsx";
import { permissionsRoute } from "../routes/permissionsRoute.tsx";
import { productSettingsRoute } from "../routes/productSettingsRoute.tsx";
import { profileRoute } from "../routes/profileRoute.tsx";
import { roleRoute } from "../routes/roleRoute.tsx";
import { rolesRoute } from "../routes/rolesRoute.tsx";
import { secretSourceRoute } from "../routes/secretSourceRoute.tsx";
import { secretSourcesRoute } from "../routes/secretSourcesRoute.tsx";
import { secretsRoute } from "../routes/secretsRoute.tsx";
import { serviceAccountRoute } from "../routes/serviceAccountRoute.tsx";
import { serviceAccountsRoute } from "../routes/serviceAccountsRoute.tsx";
import { supportRoute } from "../routes/supportRoute.tsx";
import { teamRoute } from "../routes/teamRoute.tsx";
import { teamsRoute } from "../routes/teamsRoute.tsx";
import { userRoute } from "../routes/userRoute.tsx";
import { usersRoute } from "../routes/usersRoute.tsx";
import { webhookRoute } from "../routes/webhookRoute.tsx";
import { webhooksRoute } from "../routes/webhooksRoute.tsx";

/**
 * The routes of the host's own pages below the layout (home, the
 * organization's screens, the user's own pages). A new screen of the
 * platform is a route file in `routes/` and an entry here; its path must not
 * be a module slug, which the registry never configures for `organization`,
 * `account`, `secrets` or `support`.
 */
export const HOST_ROUTES = [
  homeRoute,
  usersRoute,
  userRoute,
  teamsRoute,
  teamRoute,
  rolesRoute,
  roleRoute,
  permissionsRoute,
  permissionRoute,
  serviceAccountsRoute,
  serviceAccountRoute,
  organizationPluginPageRoute,
  organizationSettingsRoute,
  productSettingsRoute,
  applicationsRoute,
  customerServicesRoute,
  customerServiceRoute,
  modulesRoute,
  customerModuleRoute,
  certificateAuthorityRoute,
  profileRoute,
  myApplicationsRoute,
  webhooksRoute,
  webhookRoute,
  identityProvidersRoute,
  identityProviderRoute,
  secretsRoute,
  secretSourcesRoute,
  secretSourceRoute,
  supportRoute,
] as const;
