import type { Meta, StoryObj } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import { userEvent, within } from "storybook/test";
import { ADMIN, MEMBER, moduleOf, modules } from "./testing/platformFixtures.ts";
import { platformHandlers, type PlatformHandlersOptions } from "./testing/platformHandlers.ts";
import { type RouteLoaded, routeLoader, type RouteParameter, RouteStory } from "./testing/RouteStory.tsx";

/**
 * Every route of the host as a story: the console booted as `startHost`
 * boots it, at `parameters.route.path`, against the in-memory platform API
 * of `src/testing/` (MSW), with the modules of `sampleModules.tsx`: the
 * sample module `notes` and the mock products `mcp-gateway` and `connector`,
 * `legacy` unavailable, and `reports` a product not enabled. The stories of
 * module loading add the modules of the module tests (`test/modules.spec.ts`).
 * `stories.test.tsx` renders each one and fails for a route without a story. End-to-end tests open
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

/**
 * Opens the command menu as a user does, with Ctrl+K, types `search` and
 * waits for the group `group` of what the platform found.
 */
function openCommandMenu(search = "", group?: string): NonNullable<Story["play"]> {
  return async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.keyboard("{Control>}k{/Control}");
    const input = await page.findByRole("combobox");
    if (search !== "") await userEvent.type(input, search);
    if (group !== undefined) await page.findByRole("group", { name: group }, { timeout: 3000 });
  };
}

/**
 * Opens the notifications in the top bar as a user does and waits until
 * `shown` is in their panel: a notification, the empty state or the error.
 */
function openNotifications(shown: string): NonNullable<Story["play"]> {
  return async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(await page.findByRole("button", { name: /^(Notifications|Benachrichtigungen)/u }));
    const panel = await page.findByRole("dialog", { name: /^(Notifications|Benachrichtigungen)$/u });
    await within(panel).findByText(shown, {}, { timeout: 3000 });
  };
}

export const Home = at({ path: "/", heading: "Welcome, Ada" });
export const HomeAsMember = at({ path: "/", heading: "Welcome, Bob" }, { persona: MEMBER });
/** A product's own address only leads to its first page. */
export const SampleProduct = at({ path: "/notes", heading: "Notebooks" });
export const SampleProductNotebooks = at({ path: "/notes/notebooks", heading: "Notebooks" });
/** The product's command `create-notebook` (`?action=create`), answered with `useRequestedAction`. */
export const SampleProductCommand = at({
  path: "/notes/notebooks?action=create",
  heading: "Notebooks",
  dialog: "Create notebook",
});
export const SampleProductShared = at({ path: "/notes/shared", heading: "Shared with me" });
export const SampleProductTemplates = at({ path: "/notes/templates", heading: "Templates" });
export const McpGateway = at({ path: "/mcp-gateway", heading: "Servers" });
export const McpGatewayServers = at({ path: "/mcp-gateway/servers", heading: "Servers" });
export const McpGatewayConnections = at({ path: "/mcp-gateway/connections", heading: "Connections" });
export const McpGatewayPolicies = at({ path: "/mcp-gateway/policies", heading: "Policies" });
export const McpGatewayAuditLog = at({ path: "/mcp-gateway/audit-log", heading: "Audit log" });
export const Connector = at({ path: "/connector", heading: "Sources" });
export const ConnectorSources = at({ path: "/connector/sources", heading: "Sources" });
export const ConnectorSyncs = at({ path: "/connector/syncs", heading: "Syncs" });
/** An address below a module that none of its pages has. */
export const NotesAddressNotFound = at({ path: "/notes/no-such-page", heading: "Page not found" });
export const McpGatewayAddressNotFound = at({ path: "/mcp-gateway/no-such-page", heading: "Page not found" });
export const ConnectorAddressNotFound = at({ path: "/connector/no-such-page", heading: "Page not found" });
/** A module that fails to load, opened by its address: the page says so. */
export const UnavailableModule = at({ path: "/legacy", heading: "Legacy is unavailable" });
/** A module that never answers: the console starts after 3 s without it, with every other module. */
export const ModuleNeverAnswers = at(
  { path: "/", heading: "Welcome, Ada" },
  { modules: [...modules, moduleOf("x-silent", "Silent", 4)] },
);
/** A module that never answers, opened by its address: unavailable after 10 s. */
export const ModuleNeverAnswersOpened = at(
  { path: "/x-silent", heading: "Silent is unavailable" },
  { modules: [...modules, moduleOf("x-silent", "Silent", 4)] },
);
/** A module that arrives after the loading screen: its card and navigation join when it arrives. */
export const ModuleArrivesLate = at(
  { path: "/", heading: "Welcome, Ada" },
  { modules: [...modules, moduleOf("x-late", "Late", 4)] },
);
/** A module that fails a check of the host: off, and its address says so. */
export const DefectiveModule = at(
  { path: "/x-broken", heading: "Broken cannot be shown" },
  { modules: [...modules, moduleOf("x-broken", "Broken", 4)] },
);
/** Two modules want the one banner of `notes`: the first in registration order wins. */
export const ExtensionPointConflict = at(
  { path: "/notes/notebooks", heading: "Notebooks" },
  { modules: [...modules, moduleOf("x-banner-a", "Banner A", 4), moduleOf("x-banner-b", "Banner B", 5)] },
);
/** A module whose home widget is gone after an update: its place offers to reload. */
export const MissingFileAfterUpdate = at(
  { path: "/", heading: "Welcome, Ada" },
  { modules: [...modules, moduleOf("x-stale", "Stale", 4)] },
);
export const NotFound = at({ path: "/no-such-page", heading: "Page not found" });

export const Users = at({ path: "/organization/users", heading: "Users" });
export const UsersAsMember = at({ path: "/organization/users", heading: "Users" }, { persona: MEMBER });
export const InviteUser = at({
  path: "/organization/users?action=invite",
  heading: "Users",
  dialog: "Invite a user",
});
export const User = at({ path: "/organization/users/01900000-0000-7626-8f62-000000000000", heading: "Bob" });
export const Teams = at({ path: "/organization/teams", heading: "Teams" });
export const CreateTeam = at({
  path: "/organization/teams?action=create",
  heading: "Teams",
  dialog: "Create a team",
});
export const Team = at({
  path: "/organization/teams/01900000-0003-7656-8e67-000000000000",
  heading: "Engineering",
});
export const Roles = at({ path: "/organization/roles", heading: "Roles" });
export const CreateRole = at({
  path: "/organization/roles?action=create",
  heading: "Roles",
  dialog: "Create a role",
});
export const Role = at({
  path: "/organization/roles/01900000-0002-7617-8564-69746f720000",
  heading: "Auditor",
});
export const Permissions = at({ path: "/organization/permissions", heading: "Permissions" });
export const Permission = at({ path: "/organization/permissions/notes.use", heading: "Use Notes" });
export const ServiceAccounts = at({ path: "/organization/service-accounts", heading: "Service accounts" });
export const CreateServiceAccount = at({
  path: "/organization/service-accounts?action=create",
  heading: "Service accounts",
  dialog: "Create service account",
});
export const ServiceAccount = at({
  path: "/organization/service-accounts/01900000-0004-7636-8900-000000000000",
  heading: "ci",
});
export const OrganizationSettings = at({ path: "/organization/settings", heading: "Organization settings" });
export const OrganizationSettingsInGerman = at(
  { path: "/organization/settings", heading: "Organisationseinstellungen" },
  { persona: { ...ADMIN, locale: "de" } },
);
/** Every product of the installation: `reports` is the one the organization has not enabled, `legacy` has an invalid manifest. */
export const Products: Story = {
  ...at({ path: "/organization/products", heading: "Products" }),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const card = async (name: string) => {
      const element = (await page.findByText(name, { selector: "h2" })).closest<HTMLElement>(
        "[data-product]",
      );
      if (element === null) throw new Error(`No card holds the product ${name}.`);
      return within(element);
    };
    await (await card("Notes")).findByText("Enabled");
    await (await card("Reports")).findByText("Not enabled");
    // The owner sees why the platform keeps a product off.
    await (await card("Legacy")).findByText(/the manifest is invalid/u);
  },
};
export const Applications = at({ path: "/organization/applications", heading: "Applications" });
/** An application the command menu opens: its list, searched for its name. */
export const ApplicationsSearched = at({
  path: "/organization/applications?search=Claude",
  heading: "Applications",
});
/** The user's own profile: account, language and theme, one active authenticator app, and sessions. */
export const Profile = at({ path: "/account/profile", heading: "Profile" });
/** A member without an authenticator app, who may add one. */
export const ProfileAsMember = at({ path: "/account/profile", heading: "Profile" }, { persona: MEMBER });
/** A user who saved German and the dark theme on the account: a browser that kept nothing starts with both. */
export const ProfileFromAccount = at(
  { path: "/account/profile", heading: "Profil" },
  { persona: { ...ADMIN, theme: "dark", locale: "de" } },
);
export const MyApplications = at({ path: "/account/applications", heading: "My applications" });
export const Webhooks = at({ path: "/organization/webhooks", heading: "Webhooks" });
export const CreateWebhook = at({
  path: "/organization/webhooks?action=create",
  heading: "Webhooks",
  dialog: "Add webhook",
});
export const Webhook = at({
  path: "/organization/webhooks/01900000-000f-7736-8965-6d0000000000",
  heading: "https://siem.kestrel.example/fundus",
});

/** The organization's customer services: `Invoices` active, `Expenses` disabled. */
export const CustomerServices = at({ path: "/organization/customer-services", heading: "Customer services" });
export const RegisterCustomerService = at({
  path: "/organization/customer-services?action=register",
  heading: "Customer services",
  dialog: "Register a customer service",
});
export const CustomerService = at({
  path: "/organization/customer-services/01900000-0013-7000-8000-000000000001",
  heading: "Invoices",
});
/** The certificate of the organization's own authority, which the servers of its customer services trust. */
export const CertificateAuthority = at({
  path: "/organization/certificate-authority",
  heading: "Certificate authority",
});
export const CertificateAuthorityInGerman = at(
  { path: "/organization/certificate-authority", heading: "Zertifizierungsstelle" },
  { persona: { ...ADMIN, locale: "de" } },
);

/** The notifications in the top bar: 3 unread of 23, newest first, 10 a page; most link to the page they are about. */
export const Notifications: Story = {
  ...at({ path: "/", heading: "Welcome, Ada" }),
  play: openNotifications("Grace shared “Quarterly plan” with you"),
};
/** A user without notifications. */
export const NotificationsEmpty: Story = {
  ...at({ path: "/", heading: "Welcome, Ada" }, { notifications: "none" }),
  play: openNotifications("No notifications"),
};
/** The notifications cannot be read: the panel says so and offers to try again. */
export const NotificationsFailing: Story = {
  ...at({ path: "/", heading: "Welcome, Ada" }, { notifications: "failing" }),
  play: openNotifications("Try again"),
};
export const NotificationsInGerman: Story = {
  ...at({ path: "/", heading: "Willkommen, Ada" }, { persona: { ...ADMIN, locale: "de" } }),
  play: openNotifications("Alle als gelesen markieren"),
};

/** The command menu (⌘K or Ctrl+K): actions, pages and the account. */
export const CommandMenu: Story = { ...at({ path: "/", heading: "Welcome, Ada" }), play: openCommandMenu() };
/** Typing searches the platform: the user Ada and the role Admin, and the actions whose keywords say "add". */
export const CommandMenuSearch: Story = {
  ...at({ path: "/", heading: "Welcome, Ada" }),
  play: openCommandMenu("ad", "Roles"),
};
/** A member sees no actions they may not take and searches only the directory. */
export const CommandMenuAsMember: Story = {
  ...at({ path: "/", heading: "Welcome, Bob" }, { persona: MEMBER }),
  play: openCommandMenu("ca", "Users"),
};
export const CommandMenuInGerman: Story = {
  ...at({ path: "/", heading: "Willkommen, Ada" }, { persona: { ...ADMIN, locale: "de" } }),
  play: openCommandMenu("ad", "Benutzer"),
};

export const SignIn = at(
  { path: "/sign-in?returnTo=%2Forganization%2Fusers", heading: "Sign in to Fundus" },
  signedOut,
);
export const SignInInGerman = at(
  { path: "/sign-in", heading: "Bei Fundus anmelden", language: "de" },
  signedOut,
);
export const Consent = at({
  path: "/consent?authorization=01900000-0016-7636-8c61-756465000000",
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
