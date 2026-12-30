import { createRoute } from "@tanstack/react-router";
import type { JSX } from "react";
import { AccountDialog } from "../components/AccountDialog.tsx";
import { Shell } from "../components/Shell.tsx";
import { Profile } from "../modules/identity/components/Profile.tsx";
import { NotificationsMenu } from "../modules/notifications/components/NotificationsMenu.tsx";
import { LocalModulesSection } from "../modules/registry/components/LocalModulesSection.tsx";
import { MyApplications } from "../modules/registry/components/MyApplications.tsx";
import { CertificateAuthorityProvider } from "../modules/registry/providers/CertificateAuthorityProvider.tsx";
import { rootRoute } from "./rootRoute.tsx";

/**
 * The layout of the console, without a path of its own (id `shell`): the
 * frame with the notifications in its top bar, around the host's pages, the
 * modules' pages and the page not found, which `assembleRouteTree` puts
 * below it. The user's account opens above each of them (`?account=profile`); a
 * developer runs local modules from its development section. The dialog with the certificate authority belongs to it, since
 * pages of several domains open it.
 */
export const shellRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "shell",
  component: function ShellLayout(): JSX.Element {
    return (
      <CertificateAuthorityProvider>
        <Shell
          actions={<NotificationsMenu />}
          dialogs={
            <AccountDialog
              areas={{
                profile: <Profile development={<LocalModulesSection />} />,
                applications: <MyApplications />,
              }}
            />
          }
        />
      </CertificateAuthorityProvider>
    );
  },
});
