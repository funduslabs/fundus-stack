import type { Meta, StoryObj } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import { ADMIN, MEMBER } from "./testing/platformFixtures.ts";
import { platformHandlers, type PlatformHandlersOptions } from "./testing/platformHandlers.ts";
import { type RouteLoaded, routeLoader, type RouteParameter, RouteStory } from "./testing/RouteStory.tsx";

/**
 * Every route of the host as a story: the console booted as `startHost`
 * boots it, at `parameters.route.path`, against the in-memory platform API
 * of `src/testing/` (MSW), with the sample product `notes` loaded and
 * `legacy` unavailable. `stories.test.tsx` renders each one and fails for
 * a route without a story. End-to-end tests open
 * `iframe.html?id=routes--<story>&viewMode=story` and wait for
 * `parameters.route.heading`.
 */
const meta = {
  title: "Routes",
  loaders: [routeLoader],
  render: (_args, { loaded, parameters }) => (
    <RouteStory loaded={loaded as RouteLoaded} parameters={parameters} />
  ),
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** A story at `route.path`, against a platform API of its own (signed in as the owner by default). */
function at(route: RouteParameter, platform: PlatformHandlersOptions = {}): Story {
  return { parameters: { route, mockApi: { handlers: { platform: platformHandlers(platform) } } } };
}

const signedOut = { signedOut: true } as const;

export const Home = at({ path: "/", heading: "Welcome, Ada" });
export const HomeAsMember = at({ path: "/", heading: "Welcome, Bob" }, { persona: MEMBER });
export const SampleProduct = at({ path: "/notes", heading: "Notebooks" });
export const UnavailableProduct = at({ path: "/legacy", heading: "Legacy is unavailable" });
export const NotFound = at({ path: "/no-such-page", heading: "Page not found" });

export const Users = at({ path: "/organization/users", heading: "Users" });
export const UsersAsMember = at({ path: "/organization/users", heading: "Users" }, { persona: MEMBER });
export const User = at({ path: "/organization/users/usr_bob", heading: "Bob" });
export const Teams = at({ path: "/organization/teams", heading: "Teams" });
export const Team = at({ path: "/organization/teams/tea_eng", heading: "Engineering" });
export const Roles = at({ path: "/organization/roles", heading: "Roles" });
export const Role = at({ path: "/organization/roles/rol_auditor", heading: "Auditor" });
export const Permissions = at({ path: "/organization/permissions", heading: "Permissions" });
export const Permission = at({ path: "/organization/permissions/notes.use", heading: "Use Notes" });
export const ServiceAccounts = at({ path: "/organization/service-accounts", heading: "Service accounts" });
export const ServiceAccount = at({ path: "/organization/service-accounts/sac_ci", heading: "ci" });
export const OrganizationSettings = at({ path: "/organization/settings", heading: "Organization settings" });
export const OrganizationSettingsInGerman = at(
  { path: "/organization/settings", heading: "Organisationseinstellungen" },
  { persona: { ...ADMIN, locale: "de" } },
);
export const ProductsAndLicenses = at({ path: "/organization/products", heading: "Products and licenses" });
export const Applications = at({ path: "/organization/applications", heading: "Applications" });
export const MyApplications = at({ path: "/account/applications", heading: "My applications" });
export const Webhooks = at({ path: "/organization/webhooks", heading: "Webhooks" });
export const Webhook = at({
  path: "/organization/webhooks/whs_siem",
  heading: "https://siem.acme.example/fundus",
});

export const SignIn = at(
  { path: "/sign-in?returnTo=%2Forganization%2Fusers", heading: "Sign in to Fundus" },
  signedOut,
);
export const SignInInGerman = at(
  { path: "/sign-in", heading: "Bei Fundus anmelden", language: "de" },
  signedOut,
);
export const Consent = at({
  path: "/consent?authorization=azn_claude",
  heading: "Allow Claude Desktop to act as you in Notes?",
});
export const AcceptInvitation = at(
  { path: "/invitations/accept#token=story-invitation", heading: "Join your organization" },
  signedOut,
);

/** The platform cannot be read: the console says so instead of starting. */
export const StartupError: Story = {
  parameters: {
    route: { path: "/", heading: "The console could not start" } satisfies RouteParameter,
    mockApi: {
      handlers: {
        platform: [
          http.get("*/api/platform/v1/auth/me", () => new HttpResponse(null, { status: 503 })),
          ...platformHandlers(),
        ],
      },
    },
  },
};
