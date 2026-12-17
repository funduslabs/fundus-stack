import {
  defineModule,
  definePlugin,
  type ICreateModuleRoutes,
  type IModule,
  platformCommands,
  platformHomeWidgets,
  platformNavigationItems,
  platformRoutes,
  useLanguage,
  usePlatform,
} from "@fundusstack/module-sdk";
import { SDK_VERSION } from "@fundusstack/module-sdk/host";
import { createMemoryHistory, createRoute } from "@tanstack/react-router";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { IBootedHost } from "./interfaces/IBootedHost.ts";
import { bootHost } from "./services/bootHost.ts";
import type { IFederationRuntime } from "./interfaces/IFederationRuntime.ts";
import type { IHostModuleState } from "./interfaces/IHostModuleState.ts";
import { loadModule } from "./services/loadModule.ts";
import { readModules } from "./services/readModules.ts";
import { readSession } from "./services/readSession.ts";
import { HostConsole } from "./components/HostConsole.tsx";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const PLATFORM = `^${SDK_VERSION.split(".").slice(0, 2).join(".")}`;

/** The sample module's own texts, as a module brings them. */
const TEXTS = {
  en: { notebooks: "Notebooks", recent: "Recent notes" },
  de: { notebooks: "Notizbücher", recent: "Neueste Notizen" },
} as const;

function NotebooksPage() {
  const { module: own, permissions } = usePlatform();
  const manages = permissions.has("notes.manage") ? ", managing" : "";
  return <h1>{`${TEXTS[useLanguage()].notebooks} (${own.slug} ${own.version}${manages})`}</h1>;
}

function RecentNotes() {
  return <p data-testid="recent-notes">{TEXTS[useLanguage()].recent}</p>;
}

const notesPages: ICreateModuleRoutes = (parentRoute) => [
  createRoute({ getParentRoute: () => parentRoute, path: "/", component: NotebooksPage }),
  createRoute({ getParentRoute: () => parentRoute, path: "notebooks", component: NotebooksPage }),
];

/** The sample module: pages, two navigation entries (one for managers), a command and a home widget. */
const notes = defineModule({
  slug: "notes",
  version: "1.2.0",
  platform: PLATFORM,
  isEnabled: ({ permissions }) => permissions.has("notes.use"),
  plugins: [
    definePlugin(platformRoutes, { load: async () => notesPages }),
    definePlugin(platformNavigationItems, {
      meta: { label: { en: "Notebooks", de: "Notizbücher" }, icon: "book", path: "/notebooks" },
    }),
    definePlugin(platformNavigationItems, {
      isEnabled: ({ permissions }) => permissions.has("notes.manage"),
      meta: { label: { en: "Settings", de: "Einstellungen" }, icon: "settings", path: "/settings" },
    }),
    definePlugin(platformCommands, {
      meta: { label: { en: "Create notebook", de: "Notizbuch anlegen" }, icon: "book", path: "/notebooks" },
    }),
    definePlugin(platformHomeWidgets, { load: async () => RecentNotes }),
  ],
});

/** A module of one page at `/<slug>`, enabled for everyone. */
function pageModule(slug: string, pages: ICreateModuleRoutes): IModule {
  return defineModule({
    slug,
    version: "1.0.0",
    platform: PLATFORM,
    plugins: [definePlugin(platformRoutes, { load: async () => pages })],
  });
}

/** A Module Federation runtime that serves each remote's `./module` from a map. */
function fakeFederation(modules: Record<string, () => Promise<unknown>>) {
  const registered: { name: string; entry: string }[] = [];
  const requested: string[] = [];
  const federation: IFederationRuntime = {
    registerRemotes: (remotes) => void registered.push(...remotes),
    loadRemote: async <T,>(id: string) => {
      requested.push(id);
      const load = modules[id];
      if (load === undefined) throw new Error(`${id} cannot be loaded`);
      return { default: await load() } as T;
    },
  };
  return { federation, registered, requested };
}

/** A platform API with the session of Ada and these modules in the list. */
function fakePlatform(input: { slugs: readonly string[]; permissions: readonly string[]; locale?: string }) {
  const answers: Record<string, unknown> = {
    "/api/platform/v1/auth/me?include=effectivePermissions": {
      data: {
        id: "01900000-0000-7310-8000-000000000000",
        attributes: { displayName: "Ada", email: "ada@example.com", locale: input.locale ?? "en" },
        relationships: {
          effectivePermissions: { data: input.permissions.map((id) => ({ type: "permissions", id })) },
        },
      },
    },
    "/api/platform/v1/auth/me?fields[users]=locale,theme": {
      data: { attributes: { locale: input.locale ?? "en" } },
    },
    "/api/platform/v1/organization": {
      data: { id: "01900000-0001-7310-8000-000000000000", attributes: { name: "Kestrel Logistics" } },
    },
    "/api/platform/v1/organization/modules?page[size]=100": {
      data: input.slugs.map((slug, position) => ({
        type: "modules",
        id: slug,
        attributes: { name: slug[0]?.toUpperCase() + slug.slice(1), source: "installation", position },
      })),
      links: { next: null },
    },
  };
  return async (request: string | URL | Request) =>
    Response.json(answers[request instanceof Request ? request.url : request.toString()]);
}

/** Boots the console as `startHost` does and renders it at `path`. */
async function renderHost(input: {
  modules?: Record<string, () => Promise<unknown>>;
  slugs?: readonly string[];
  permissions?: readonly string[];
  path?: string;
  language?: "en" | "de";
}) {
  const modules = input.modules ?? { "fundus_notes/module": async () => notes };
  const fake = fakeFederation(modules);
  const host = await bootHost({
    fetch: fakePlatform({
      slugs: input.slugs ?? ["notes"],
      permissions: input.permissions ?? ["notes.use"],
      locale: input.language ?? "en",
    }),
    federation: fake.federation,
    browserLanguage: "en",
    history: createMemoryHistory({ initialEntries: [input.path ?? "/"] }),
  });
  await act(async () => {
    render(<HostConsole host={host} onSignedOut={vi.fn<() => void>()} />);
    await host.modules.settled;
  });
  // The routes of the plugins load after the modules.
  await screen.findByRole("heading", { level: 1 });
  return { host, ...fake };
}

/** The states of the modules, as the administration reads them. */
function statesOf(host: IBootedHost): [string, IHostModuleState["status"], string | undefined][] {
  return host.modules.states().map(({ module, status, reason }) => [module.slug, status, reason]);
}

describe("loading modules", () => {
  it("loads every module of the list from the module proxy and checks it", async () => {
    const { host, registered, requested } = await renderHost({ slugs: ["notes", "legacy"] });
    expect(registered).toEqual([
      { name: "fundus_notes", entry: "/_modules/notes/mf-manifest.json" },
      { name: "fundus_legacy", entry: "/_modules/legacy/mf-manifest.json" },
    ]);
    expect(requested).toEqual(["fundus_notes/module", "fundus_legacy/module"]);
    const states = statesOf(host);
    expect(states[0]).toEqual(["notes", "ready", undefined]);
    expect(states[1]?.slice(0, 2)).toEqual(["legacy", "unavailable"]);
    expect(states[1]?.[2]).toMatch(/legacy could not be loaded/u);
    expect(host.modules.states()[0]?.platform?.module).toEqual({
      slug: "notes",
      name: "Notes",
      version: "1.2.0",
    });
  });

  it("switches a module off that fails a check, and says so at its address", async () => {
    const { host } = await renderHost({
      slugs: ["notes", "wiki"],
      modules: {
        "fundus_notes/module": async () => notes,
        "fundus_wiki/module": async () => ({ slug: "wiki" }),
      },
      path: "/wiki/anything",
    });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Wiki cannot be shown");
    expect(statesOf(host)[1]?.slice(0, 2)).toEqual(["wiki", "defective"]);
    expect(host.modules.registry.problems().map((problem) => problem.kind)).toEqual(["module_defective"]);
  });

  it("makes a module whose pages break the route tree defective and keeps the others", async () => {
    const duplicate: ICreateModuleRoutes = (parentRoute) => [
      createRoute({ getParentRoute: () => parentRoute, path: "same", component: NotebooksPage }),
      createRoute({ getParentRoute: () => parentRoute, path: "same", component: NotebooksPage }),
    ];
    const { host } = await renderHost({
      slugs: ["notes", "wiki"],
      modules: {
        "fundus_notes/module": async () => notes,
        "fundus_wiki/module": async () => pageModule("wiki", duplicate),
      },
      path: "/notes/notebooks",
    });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Notebooks (notes 1.2.0)");
    await vi.waitFor(() => expect(statesOf(host)[1]?.slice(0, 2)).toEqual(["wiki", "defective"]));
  });

  it("gives up on a module that does not arrive within 10 s", async () => {
    vi.useFakeTimers();
    const silent: IFederationRuntime = { registerRemotes: () => {}, loadRemote: () => new Promise(() => {}) };
    const loading = loadModule(silent, "x-silent");
    await vi.advanceTimersByTimeAsync(9999);
    let result: Awaited<typeof loading> | undefined;
    void loading.then((value) => (result = value));
    await vi.advanceTimersByTimeAsync(0);
    expect(result).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(result).toEqual({ isOk: false, error: "x-silent did not arrive within 10 s" });
  });
});

describe("the loading screen", () => {
  it("waits at most 3 s for the modules, then shows the console and adds a later module", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    let arrive: (() => void) | undefined;
    const late = new Promise<void>((resolve) => (arrive = resolve));
    const fake = fakeFederation({
      "fundus_notes/module": async () => notes,
      "fundus_late/module": () => late.then(() => pageModule("late", notesPages)),
    });
    const host = await bootHost({
      fetch: fakePlatform({ slugs: ["notes", "late"], permissions: ["notes.use"] }),
      federation: fake.federation,
      browserLanguage: "en",
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    await act(async () => {
      render(<HostConsole host={host} onSignedOut={vi.fn<() => void>()} />);
    });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Starting the console");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect((await screen.findByRole("heading", { level: 1 })).textContent).toBe("Welcome, Ada");
    expect(screen.queryByRole("link", { name: "Open Late" })).toBeNull();
    await act(async () => arrive?.());
    expect(await screen.findByRole("link", { name: "Open Late" })).toBeTruthy();
  });

  it("waits only for the module of a page opened directly", async () => {
    const fake = fakeFederation({
      "fundus_notes/module": async () => notes,
      "fundus_slow/module": () => new Promise(() => {}),
    });
    const host = await bootHost({
      fetch: fakePlatform({ slugs: ["slow", "notes"], permissions: ["notes.use"] }),
      federation: fake.federation,
      browserLanguage: "en",
      history: createMemoryHistory({ initialEntries: ["/notes/notebooks"] }),
    });
    await act(async () => {
      render(<HostConsole host={host} onSignedOut={vi.fn<() => void>()} />);
    });
    expect((await screen.findByRole("heading", { level: 1, name: /^Notebooks/u })).textContent).toBe(
      "Notebooks (notes 1.2.0)",
    );
  });
});

describe("the layout", () => {
  it("shows the tenant, the user and, on the overview, its page and every module's pages", async () => {
    await renderHost({ slugs: ["notes", "legacy"] });
    expect(screen.getByTestId("tenant-name").textContent).toBe("Kestrel Logistics");
    expect(within(screen.getByRole("banner")).getByRole("button", { name: "Account of Ada" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Welcome, Ada");
    const navigation = screen.getByRole("navigation", { name: "Main" });
    const links = within(navigation)
      .getAllByRole("link")
      .map((link) => [link.textContent, link.getAttribute("href")]);
    expect(links).toEqual([
      ["Overview", "/"],
      ["Notebooks", "/notes/notebooks"],
    ]);
    const cards = screen.getByRole("list", { name: "Products" });
    expect(within(cards).getByRole("link", { name: "Open Notes" }).getAttribute("href")).toBe("/notes");
    expect(within(cards).queryByText("Legacy")).toBeNull();
    expect((await screen.findByTestId("recent-notes")).textContent).toBe("Recent notes");
  });

  it("renders a module's pages below /<slug> with its own platform object", async () => {
    await renderHost({ path: "/notes/notebooks" });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Notebooks (notes 1.2.0)");
    expect(screen.getByRole("link", { name: "Notebooks" }).getAttribute("aria-current")).toBe("page");
  });

  it("updates the navigation and the pages when the permissions change, without loading the page again", async () => {
    const { host } = await renderHost({ path: "/notes/notebooks" });
    expect(screen.queryByRole("link", { name: "Settings" })).toBeNull();
    await act(async () => host.access.setPermissions(["notes.use", "notes.manage"]));
    expect(await screen.findByRole("link", { name: "Settings" })).toBeTruthy();
    expect((await screen.findByRole("heading", { level: 1, name: /managing/u })).textContent).toBe(
      "Notebooks (notes 1.2.0, managing)",
    );
    await act(async () => host.access.setPermissions([]));
    expect((await screen.findByRole("heading", { level: 1, name: "Page not found" })).textContent).toBe(
      "Page not found",
    );
    expect(screen.queryByRole("link", { name: "Notebooks" })).toBeNull();
  });

  it("speaks German", async () => {
    await renderHost({ language: "de" });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Willkommen, Ada");
    expect(
      within(screen.getByRole("navigation", { name: "Hauptnavigation" })).getByRole("link", {
        name: "Notizbücher",
      }),
    ).toBeTruthy();
    expect(await screen.findByText("Neueste Notizen")).toBeTruthy();
  });

  it("does not find a module that is not enabled for the user, nor an unknown address", async () => {
    await renderHost({ permissions: [], path: "/notes" });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Page not found");
    cleanup();
    await renderHost({ path: "/wiki" });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Page not found");
  });

  it("keeps a failing home widget to its place and offers to reload", async () => {
    const stale = defineModule({
      slug: "stale",
      version: "1.0.0",
      platform: PLATFORM,
      plugins: [
        definePlugin(platformHomeWidgets, {
          load: () => Promise.reject(new Error("Loading chunk 7 failed")),
        }),
      ],
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    await renderHost({
      slugs: ["notes", "stale"],
      modules: { "fundus_notes/module": async () => notes, "fundus_stale/module": async () => stale },
    });
    expect(await screen.findByText("This part could not be shown.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reload" })).toBeTruthy();
    expect(await screen.findByTestId("recent-notes")).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    await renderHost({ slugs: ["notes", "legacy"] });
    await screen.findByTestId("recent-notes");
    const { violations } = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`)).toEqual([]);
  });
});

describe("reading the platform", () => {
  const fetch = fakePlatform({ slugs: ["notes", "x-invoices"], permissions: ["notes.use"], locale: "de" });

  it("reads the session without the email address", async () => {
    expect(await readSession(fetch, "en-US")).toEqual({
      principal: { id: "01900000-0000-7310-8000-000000000000", type: "user", displayName: "Ada" },
      tenant: { id: "01900000-0001-7310-8000-000000000000", name: "Kestrel Logistics" },
      permissions: ["notes.use"],
      language: "de",
    });
  });

  it("reads the modules of the tenant in their order", async () => {
    expect(await readModules(fetch)).toEqual([
      { slug: "notes", name: "Notes", position: 0 },
      { slug: "x-invoices", name: "X-invoices", position: 1 },
    ]);
  });
});
