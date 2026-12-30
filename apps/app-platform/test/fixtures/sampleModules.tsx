import {
  defineExtensionPoint,
  defineModule,
  definePlugin,
  type IModule,
  type IOrganizationPageProps,
  type ISupportPluginProps,
  platformCommands,
  platformHomeWidgets,
  platformNavigationItems,
  platformOrganizationPages,
  platformOrganizationSettingsSections,
  platformRoutes,
  platformSupport,
  platformTours,
  platformUrlSources,
  platformUsageReceivers,
  type,
  useFeature,
  useLanguage,
  usePlugin,
  useRequestedAction,
} from "@fundusstack/module-sdk";
import { createFakeUsageReceiver } from "@fundusstack/module-sdk/fakes";
import { SDK_VERSION } from "@fundusstack/module-sdk/host";
import { createRoute } from "@tanstack/react-router";
import {
  Alert,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FeatureOffInDemo,
  Field,
  Input,
  Page,
  PageHeader,
  Textarea,
} from "@fundusstack/module-sdk/components";
import { type ComponentType, useState } from "react";
import type { IFederationRuntime } from "../../src/interfaces/IFederationRuntime.ts";
import { connectorPages, gatewayPages, MockListPage, mockRoutes, notesPages } from "./mockProducts.tsx";
import { greetingModule, surveyModule, unwellModule } from "./questionModules.tsx";
import { ConnectorSettings, GatewaySettings } from "./productSettings.tsx";

/** The sample module's own texts, in every language. */
const TEXTS = {
  en: {
    recent: "Recent notes",
    retention: "Deleted notebooks are kept for 30 days. Until then, their owner can restore them.",
    create: "Create notebook",
    createDescription: "The sample module opened this dialog for its command.",
    importDescription: "Bring notebooks of another tool into Notes, for the whole organization.",
    importFiles: "Import Files",
    close: "Close",
  },
  de: {
    recent: "Neueste Notizen",
    retention:
      "Gelöschte Notizbücher werden 30 Tage aufbewahrt. So lange kann ihr Eigentümer sie wiederherstellen.",
    create: "Notizbuch anlegen",
    createDescription: "Das Beispielmodul hat diesen Dialog für seinen Befehl geöffnet.",
    importDescription:
      "Holen Sie Notizbücher aus einem anderen Werkzeug in Notizen, für die ganze Organisation.",
    importFiles: "Dateien importieren",
    close: "Schließen",
  },
} as const;

/** How long the module `x-late` takes to arrive: longer than the loading screen waits. */
const LATE_MODULE_MS = 4000;

/** The range of platform versions the build preset would write into every configuration. */
const PLATFORM = `^${SDK_VERSION.split(".").slice(0, 2).join(".")}`;

/** An extension point of `notes` for exactly one plugin: a banner above the notebooks. */
const notebooksBanner = defineExtensionPoint({
  id: "notes.notebooks.banner",
  version: 1,
  kind: "component",
  isMultiple: false,
  description: "A banner above the notebooks.",
  props: type<Record<string, never>>(),
});

/** The notebooks; the command `create` opens its create dialog, the banner of another module shows above. */
function NotebooksPage() {
  const text = TEXTS[useLanguage()];
  const [creating, setCreating] = useState(false);
  const banner = usePlugin(notebooksBanner);
  useRequestedAction("create", () => setCreating(true));
  return (
    <MockListPage page={notesPages.notebooks}>
      {banner !== undefined && <banner.Component />}
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent closeLabel={text.close}>
          <DialogHeader>
            <DialogTitle>{text.create}</DialogTitle>
            <DialogDescription>{text.createDescription}</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </MockListPage>
  );
}

function RecentNotes() {
  return <p>{TEXTS[useLanguage()].recent}</p>;
}

/** The settings of the notes, with a button for `import_files`, a feature that is off in demos. */
function NotesSettings() {
  const text = TEXTS[useLanguage()];
  const importFiles = useFeature("import_files");
  return (
    <div className="flex flex-col items-start gap-4">
      <p className="text-fg-muted">{text.retention}</p>
      <p className="text-fg-muted">{text.importDescription}</p>
      {importFiles.status === "off" ? (
        <FeatureOffInDemo
          variant="inline"
          feature={text.importFiles}
          contactUrl={importFiles.contactUrl}
          onContact={importFiles.onContact}
        />
      ) : (
        <Button>{text.importFiles}</Button>
      )}
    </div>
  );
}

/** A navigation entry of a module, at the path of one of its pages. */
function entryOf(path: string, label: { en: string; de: string }, icon: string) {
  return definePlugin(platformNavigationItems, { meta: { label, icon, path } });
}

/**
 * The sample module `notes`: pages, navigation, a command, a home widget, a
 * section of the organization settings for administrators and an extension
 * point.
 */
const notes = defineModule({
  slug: "notes",
  version: "1.0.0",
  platform: PLATFORM,
  hasRecordingMarks: true,
  isEnabled: ({ permissions }) => permissions.has("notes.use"),
  extensionPoints: [notebooksBanner],
  plugins: [
    definePlugin(platformRoutes, {
      load: async () => mockRoutes(Object.values(notesPages), { notebooks: NotebooksPage }),
    }),
    entryOf("/notebooks", notesPages.notebooks.title, "book"),
    entryOf("/shared", notesPages.shared.title, "users"),
    entryOf("/templates", notesPages.templates.title, "files"),
    definePlugin(platformCommands, {
      meta: {
        label: { en: "Create notebook", de: "Notizbuch anlegen" },
        icon: "book",
        path: "/notebooks",
        action: "create",
        keywords: { en: "add new", de: "neu hinzufügen" },
      },
    }),
    definePlugin(platformHomeWidgets, { load: async () => RecentNotes }),
    definePlugin(platformOrganizationSettingsSections, {
      meta: {
        title: { en: "Notes", de: "Notizen" },
        description: {
          en: "What happens to deleted notebooks, and how notebooks of other tools get into Notes.",
          de: "Was mit gelöschten Notizbüchern geschieht und wie Notizbücher anderer Werkzeuge in Notizen kommen.",
        },
      },
      isEnabled: ({ permissions }) => permissions.has("platform.manage_organization"),
      load: async () => NotesSettings,
    }),
  ],
});

/** The section of a mock product in the organization settings, for administrators. */
function settingsOf(name: string, description: { en: string; de: string }, Settings: ComponentType) {
  return definePlugin(platformOrganizationSettingsSections, {
    meta: { title: { en: name, de: name }, description },
    isEnabled: ({ permissions }) => permissions.has("platform.manage_organization"),
    load: async () => Settings,
  });
}

/** A mock product as a module: its pages, one navigation entry each, and its organization settings. */
function mockModule(
  slug: string,
  pages: typeof gatewayPages,
  icons: readonly string[],
  settings: ReturnType<typeof settingsOf>,
): IModule {
  return defineModule({
    slug,
    version: "1.0.0",
    platform: PLATFORM,
    isEnabled: ({ permissions }) => permissions.has(`${slug}.use`),
    plugins: [
      definePlugin(platformRoutes, { load: async () => mockRoutes(pages) }),
      ...pages.map((page, index) => entryOf(`/${page.path}`, page.title, icons[index] ?? "file")),
      settings,
    ],
  });
}

/** A module that adds only a banner to the notebooks of `notes`. */
function bannerModule(slug: string, text: string): IModule {
  return defineModule({
    slug,
    version: "1.0.0",
    platform: PLATFORM,
    plugins: [definePlugin(notebooksBanner, { load: async () => () => <Alert tone="info">{text}</Alert> })],
  });
}

/** The banner of `notes` in a version `notes` does not offer. */
const notebooksBannerV2 = defineExtensionPoint({ ...notebooksBanner, version: 2 });

/** A module whose plugin is for a version of the banner that `notes` no longer offers: it is ignored. */
const outdated = defineModule({
  slug: "x-outdated",
  version: "0.9.0",
  platform: PLATFORM,
  plugins: [
    definePlugin(notebooksBannerV2, {
      load: async () => () => <Alert tone="info">Banner of Outdated</Alert>,
    }),
  ],
});

/** A module that arrives after the loading screen, with one page. */
const late = defineModule({
  slug: "x-late",
  version: "1.0.0",
  platform: PLATFORM,
  plugins: [
    definePlugin(platformRoutes, { load: async () => mockRoutes(gatewayPages.slice(0, 1)) }),
    entryOf(`/${gatewayPages[0]?.path ?? ""}`, { en: "Late servers", de: "Späte Server" }, "server"),
  ],
});

/** A module whose home widget is gone after an update: the file of its old version no longer exists. */
const stale = defineModule({
  slug: "x-stale",
  version: "1.0.0",
  platform: PLATFORM,
  plugins: [
    definePlugin(platformHomeWidgets, {
      load: () => Promise.reject(new Error("Loading chunk 42 failed: 404 /_modules/x-stale/static/js/42.js")),
    }),
  ],
});

/** A module whose pages break the route tree: two pages at one address. */
const duplicate = defineModule({
  slug: "x-duplicate",
  version: "1.0.0",
  platform: PLATFORM,
  plugins: [
    definePlugin(platformRoutes, {
      load: async () => mockRoutes([...gatewayPages.slice(0, 1), ...gatewayPages.slice(0, 1)]),
    }),
  ],
});

/** A customer module that passes every check: a module of its own with nothing on the page. */
const invoices = defineModule({ slug: "x-invoices", version: "2.1.0", platform: PLATFORM, plugins: [] });

/** Stands for the extension that shows the products of the installation; only its place in the module list matters here. */
const cloud = defineModule({ slug: "cloud", version: "1.0.0", platform: PLATFORM, plugins: [] });

/** A customer module whose configuration names another slug than its registration `x-renamed`. */
const renamed = defineModule({
  slug: "x-renamed-elsewhere",
  version: "1.0.0",
  platform: PLATFORM,
  plugins: [],
});

/** A module that offers addresses wherever the URL of a customer's system is entered. */
const partners = defineModule({
  slug: "x-partners",
  version: "1.0.0",
  platform: PLATFORM,
  plugins: [
    definePlugin(platformUrlSources, {
      meta: { title: { en: "Partner systems", de: "Partnersysteme" }, isClientCertificateRequired: true },
      load: async () => async () => ({
        addresses: [
          {
            name: "Orders",
            description: "The order system in Hamburg",
            url: "https://partners.kestrel.example/orders",
            canBeChosen: true,
            managePath: "/x-partners/orders",
          },
          { name: "Archive", url: "https://partners.kestrel.example/archive", canBeChosen: false },
        ],
        baseUrls: ["https://partners.kestrel.example"],
      }),
    }),
  ],
});

/** The first page of `x-guide`, which says that its tour runs once it was started. */
function GuidePage() {
  const [isTourOpen, setIsTourOpen] = useState(false);
  useRequestedAction("start-tour", () => setIsTourOpen(true));
  const [page] = gatewayPages;
  if (page === undefined) return null;
  return (
    <MockListPage page={page}>{isTourOpen && <Alert tone="info">Step 1 of the tour</Alert>}</MockListPage>
  );
}

/** A module that offers a guided tour through its page. */
const guide = defineModule({
  slug: "x-guide",
  version: "1.0.0",
  platform: PLATFORM,
  plugins: [
    definePlugin(platformRoutes, {
      load: async () => mockRoutes(gatewayPages.slice(0, 1), { [gatewayPages[0]?.path ?? ""]: GuidePage }),
    }),
    definePlugin(platformTours, {
      meta: {
        title: { en: "Tour of the servers", de: "Tour durch die Server" },
        description: {
          en: "Approve a server, block another and see who used which. About five minutes.",
          de: "Geben Sie einen Server frei, sperren Sie einen anderen und sehen Sie, wer welchen benutzt hat. Etwa fünf Minuten.",
        },
        path: `/${gatewayPages[0]?.path ?? ""}`,
        action: "start-tour",
      },
    }),
  ],
});

/** The help of `x-support`: what the host tells it, and a form it closes. */
function SampleSupport(props: ISupportPluginProps) {
  const { variant, request, onClose, path, failedModules } = props;
  const form = (
    <div className="flex flex-col gap-4">
      <p>{`Shown as ${variant}, opened on ${path ?? "its own page"}, not loaded: ${failedModules.join(", ")}`}</p>
      <Field label="Subject">
        <Input defaultValue={request.subject} />
      </Field>
      <Field label="Message">
        <Textarea defaultValue={request.message} />
      </Field>
    </div>
  );
  if (variant === "page") return form;
  return (
    <>
      <DialogBody>{form}</DialogBody>
      <DialogFooter>
        <Button variant="primary" onClick={onClose}>
          Send
        </Button>
      </DialogFooter>
    </>
  );
}

/** A module that provides the help of the installation. */
const support = defineModule({
  slug: "x-support",
  version: "1.0.0",
  platform: PLATFORM,
  plugins: [definePlugin(platformSupport, { load: async () => SampleSupport })],
});

/** A page of `x-help` among the organization's pages: what the host tells it. */
function HelpPage({ platformVersion, failedModules }: IOrganizationPageProps) {
  return (
    <Page>
      <PageHeader title="Diagnostics" description={`Platform ${platformVersion}`} />
      <p>Not loaded: {failedModules.join(", ")}</p>
    </Page>
  );
}

/** Who may see the pages of `x-help`. */
const managesOrganization: IModule["isEnabled"] = ({ permissions }) =>
  permissions.has("platform.manage_organization");

/** A module with pages among the organization's pages; the host has a page of its own at the path of the last one. */
const help = defineModule({
  slug: "x-help",
  version: "1.0.0",
  platform: PLATFORM,
  isEnabled: managesOrganization,
  plugins: [
    definePlugin(platformOrganizationPages, {
      meta: {
        label: { en: "Inventory", de: "Bestand" },
        icon: "package",
        path: "/inventory",
        count: "products",
      },
      load: async () => () => <PageHeader title="Inventory" />,
    }),
    definePlugin(platformOrganizationPages, {
      meta: { label: { en: "Diagnostics", de: "Diagnose" }, icon: "gauge", path: "/diagnostics" },
      load: async () => HelpPage,
    }),
    definePlugin(platformOrganizationPages, {
      meta: { label: { en: "Other users", de: "Andere Benutzer" }, icon: "users", path: "/users" },
      load: async () => () => <PageHeader title="Other users" />,
    }),
  ],
});

/** A module that receives the usage events and keeps them on the page (`storyUsage`). */
const usage = defineModule({
  slug: "x-usage",
  version: "1.0.0",
  platform: PLATFORM,
  plugins: [
    definePlugin(platformUsageReceivers, {
      load: async () => {
        const receiver = createFakeUsageReceiver();
        Reflect.set(window, "storyUsage", receiver);
        return receiver;
      },
    }),
  ],
});

/** A page of `crashing` that crashes with a message nobody may report. */
function CrashingPage(): never {
  throw new TypeError("Ada Lovelace has no items");
}

/** A product whose page for one item and whose home widget crash. */
const crashing = defineModule({
  slug: "crashing",
  version: "1.0.0",
  platform: PLATFORM,
  plugins: [
    definePlugin(platformRoutes, {
      load: async () => (parentRoute) => [
        createRoute({ getParentRoute: () => parentRoute, path: "items/$itemId", component: CrashingPage }),
      ],
    }),
    definePlugin(platformHomeWidgets, { load: async () => CrashingPage }),
  ],
});

/** What each remote's `./module` answers. */
const exposed: Readonly<Record<string, () => Promise<unknown>>> = {
  "fundus_notes/module": async () => ({ default: notes }),
  "fundus_gateway/module": async () => ({
    default: mockModule(
      "gateway",
      gatewayPages,
      ["server", "plug", "shield-check", "scroll-text"],
      settingsOf(
        "Gateway",
        {
          en: "Which MCP servers agents may reach, and how long their calls stay on record.",
          de: "Welche MCP-Server Agenten erreichen dürfen und wie lange ihre Aufrufe gespeichert bleiben.",
        },
        GatewaySettings,
      ),
    ),
  }),
  "fundus_connector/module": async () => ({
    default: mockModule(
      "connector",
      connectorPages,
      ["database", "history"],
      settingsOf(
        "Connector",
        {
          en: "How the connectors in your networks stay connected.",
          de: "Wie die Connectors in Ihren Netzwerken verbunden bleiben.",
        },
        ConnectorSettings,
      ),
    ),
  }),
  "fundus_cloud/module": async () => ({ default: cloud }),
  "fundus_x_late/module": () =>
    new Promise((resolve) => setTimeout(() => resolve({ default: late }), LATE_MODULE_MS)),
  // Never answers: the host gives up after its time limit.
  "fundus_x_silent/module": () => new Promise(() => {}),
  // Not a module configuration of the module SDK: defective.
  "fundus_x_broken/module": async () => ({ default: { slug: "x-broken", version: "1.0.0" } }),
  "fundus_x_banner_a/module": async () => ({ default: bannerModule("x-banner-a", "Banner of Banner A") }),
  "fundus_x_banner_b/module": async () => ({ default: bannerModule("x-banner-b", "Banner of Banner B") }),
  "fundus_x_partners/module": async () => ({ default: partners }),
  "fundus_x_guide/module": async () => ({ default: guide }),
  "fundus_x_usage/module": async () => ({ default: usage }),
  "fundus_crashing/module": async () => ({ default: crashing }),
  "fundus_x_support/module": async () => ({ default: support }),
  "fundus_x_help/module": async () => ({ default: help }),
  "fundus_x_survey/module": async () => ({ default: surveyModule(PLATFORM) }),
  "fundus_x_greeting/module": async () => ({ default: greetingModule(PLATFORM) }),
  "fundus_x_unwell/module": async () => ({ default: unwellModule(PLATFORM) }),
  "fundus_x_stale/module": async () => ({ default: stale }),
  "fundus_x_outdated/module": async () => ({ default: outdated }),
  "fundus_x_duplicate/module": async () => ({ default: duplicate }),
  // A local module with a new slug, from the developer's machine.
  "fundus_x_draft/module": async () => ({ default: bannerModule("x-draft", "Banner of the local draft") }),
  "fundus_x_invoices/module": async () => ({ default: invoices }),
  "fundus_x_renamed/module": async () => ({ default: renamed }),
  // Not a module configuration of the module SDK either: defective at its checks.
  "fundus_x_faulty/module": async () => ({ default: { slug: "x-faulty", version: "1.0.0" } }),
  "fundus_x_banner_c/module": async () => ({ default: bannerModule("x-banner-c", "Banner of Banner C") }),
};

/** A remote the administration registers for the checks of a module: `<remote of the module>__check_<id>`. */
const CHECK_REMOTE = /__check_[0-9a-f]+\//u;

/**
 * A Module Federation runtime that serves the sample modules from memory:
 * `notes` (pages, navigation, a command, a home widget and the extension
 * point `notes.notebooks.banner`), the mock products `gateway` and
 * `connector`, and for the module tests `x-late` (arrives after 4 s),
 * `x-silent` (never answers), `x-broken` (defective), `x-banner-a` and
 * `x-banner-b` (both want the one banner), `x-outdated` (a plugin for a
 * version of the banner that is not offered), `x-stale` (a file of its old
 * version is gone), `x-duplicate` (two pages at one address), `x-partners`
 * (a source of addresses for the URL fields), `x-guide` (a guided tour), `x-help` (pages among the organization's),
 * `x-support` (the help of the installation), `x-usage` (a receiver of usage events),
 * `x-survey` and `x-greeting` (questions after the sign-in, the first also with a section in the profile and a receiver that
 * follows the answer), `x-unwell` (the same, but nothing of it works),
 * `crashing` (a page and a home widget that crash),
 * `x-draft` (a local module with a new slug, a banner of `notes`), and for
 * the checks of the administration `x-invoices` (passes), `x-renamed` (its
 * configuration names another slug), `x-faulty` (defective) and
 * `x-banner-c` (a third banner). A
 * remote of a check (`…__check_<id>`) serves the module it checks. The remotes
 * the host registers are kept on the page (`storyRemotes`). Any other remote fails to load, as an unreachable one
 * would; a story lists the modules it loads (`platformHandlers`).
 */
export const sampleFederation: IFederationRuntime = {
  registerRemotes: (remotes) => {
    Reflect.set(window, "storyRemotes", [...(Reflect.get(window, "storyRemotes") ?? []), ...remotes]);
  },
  loadRemote: async <T,>(id: string) => {
    // The checks of the administration load the same module under a remote of their own.
    const load = exposed[id.replace(CHECK_REMOTE, "/")];
    if (load === undefined) throw new Error(`${id} cannot be loaded`);
    return (await load()) as T;
  },
};
