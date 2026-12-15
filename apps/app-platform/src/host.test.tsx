import {
  defineRoutes,
  PLATFORM_SLOTS,
  type PlatformFetch,
  useLanguage,
  usePlatform,
} from "@fundusstack/module-sdk";
import { createPlatformRuntime, PlatformRuntimeProvider } from "@fundusstack/module-sdk/host";
import { createPlatformClient, moduleFetch } from "@fundusstack/platform-sdk";
import { PlatformClientProvider } from "@fundusstack/platform-sdk/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRoute, RouterProvider } from "@tanstack/react-router";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HostProduct, HostSession } from "./bootstrap/interfaces.ts";
import { type FederationRuntime, loadProducts } from "./bootstrap/loadProducts.ts";
import { readProducts } from "./bootstrap/readProducts.ts";
import { readSession } from "./bootstrap/readSession.ts";
import { HostProvider } from "./host/HostContext.tsx";
import { createHostI18n } from "./i18n/createHostI18n.ts";
import { createHostRouter } from "./router/createHostRouter.tsx";
import { FederationProvider } from "./slots/FederationContext.tsx";

afterEach(cleanup);

const session: HostSession = {
  principal: { id: "01900000-0000-7310-8000-000000000000", type: "user", displayName: "Ada" },
  tenant: { id: "01900000-0001-7310-8000-000000000000", name: "Kestrel Logistics" },
  permissions: ["notes.use"],
  language: "en",
};

function product(slug: string, overrides: Partial<HostProduct> = {}): HostProduct {
  const name = slug[0]?.toUpperCase() + slug.slice(1);
  return {
    slug,
    version: "1.0.0",
    name: { en: name, de: `${name} (de)` },
    status: "available",
    module: { remoteName: `fundus_${slug}`, entry: `/_modules/${slug}/1.0.0/mf-manifest.json` },
    navigation: [],
    commands: [],
    slotFills: [],
    ...overrides,
  };
}

const notes = product("notes", {
  navigation: [
    {
      id: "notebooks",
      label: { en: "Notebooks", de: "Notizbücher" },
      path: "/notes/notebooks",
      icon: "book",
      children: [
        {
          id: "shared",
          label: { en: "Shared", de: "Geteilt" },
          path: "/notes/shared",
          icon: "users",
          children: [],
        },
      ],
    },
  ],
  slotFills: [{ slot: PLATFORM_SLOTS.homeWidgets, expose: "./RecentNotes", order: 1 }],
});

/** The sample product's own texts, as a remote brings them. */
const TEXTS = {
  en: { notebooks: "Notebooks", recent: "Recent notes" },
  de: { notebooks: "Notizbücher", recent: "Neueste Notizen" },
} as const;

function NotebooksPage() {
  const { module: own } = usePlatform();
  return <h1>{`${TEXTS[useLanguage()].notebooks} (${own.slug})`}</h1>;
}

function RecentNotes() {
  return <p data-testid="recent-notes">{TEXTS[useLanguage()].recent}</p>;
}

/** The `./routes` of the sample product, as a remote exports it. */
const notesRoutes = defineRoutes((parentRoute) => [
  createRoute({ getParentRoute: () => parentRoute, path: "/", component: NotebooksPage }),
  createRoute({ getParentRoute: () => parentRoute, path: "notebooks", component: NotebooksPage }),
]);

/** A Module Federation runtime that serves exposed modules from a map. */
function fakeFederation(modules: Record<string, unknown>): FederationRuntime & {
  registered: { name: string; entry: string }[];
  requested: string[];
} {
  const registered: { name: string; entry: string }[] = [];
  const requested: string[] = [];
  return {
    registered,
    requested,
    registerRemotes: (remotes) => void registered.push(...remotes),
    loadRemote: async <T,>(id: string) => {
      requested.push(id);
      if (!(id in modules)) throw new Error(`${id} cannot be loaded`);
      return modules[id] as T;
    },
  };
}

async function renderHost(input: {
  products: HostProduct[];
  modules?: Record<string, unknown>;
  path?: string;
  language?: "en" | "de";
}) {
  const hostSession = { ...session, language: input.language ?? "en" };
  const federation = fakeFederation(
    input.modules ?? {
      "fundus_notes/routes": { default: notesRoutes },
      "fundus_notes/RecentNotes": { default: RecentNotes },
    },
  );
  const queryClient = new QueryClient();
  const { router, loaded, unavailable } = createHostRouter({
    ...(await loadProducts({
      session: hostSession,
      products: input.products,
      federation,
      toast: () => {},
    })),
    queryClient,
    history: createMemoryHistory({ initialEntries: [input.path ?? "/"] }),
  });
  const fetch = vi.fn<PlatformFetch>();
  const client = createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(fetch) });
  await act(async () => {
    render(
      <HostProvider
        value={{
          session: hostSession,
          loaded,
          unavailable,
          i18n: createHostI18n(hostSession.language),
          fetch,
          signOut: vi.fn<() => void>(),
        }}
      >
        <FederationProvider runtime={federation}>
          <QueryClientProvider client={queryClient}>
            <PlatformClientProvider
              client={client}
              tenantId="01900000-0001-7310-8000-000000000000"
              principalId="01900000-0000-7310-8000-000000000000"
            >
              <PlatformRuntimeProvider
                runtime={createPlatformRuntime({ language: hostSession.language, theme: "light" })}
              >
                <RouterProvider router={router} />
              </PlatformRuntimeProvider>
            </PlatformClientProvider>
          </QueryClientProvider>
        </FederationProvider>
      </HostProvider>,
    );
  });
  return { federation, loaded, unavailable };
}

describe("loading products", () => {
  it("registers and loads only available products the platform hands a module for", async () => {
    const { federation, loaded, unavailable } = await renderHost({
      products: [
        notes,
        product("legacy", { status: "incompatible", module: null }),
        product("offline", { status: "unreachable", module: null }),
      ],
    });
    expect(federation.registered).toEqual([
      { name: "fundus_notes", entry: "/_modules/notes/1.0.0/mf-manifest.json" },
    ]);
    expect(federation.requested).not.toContain("fundus_legacy/routes");
    expect(loaded.map((entry) => entry.product.slug)).toEqual(["notes"]);
    expect(loaded[0]?.platform.module).toEqual({ slug: "notes", name: "Notes", version: "1.0.0" });
    expect(unavailable.map((entry) => [entry.product.slug, entry.reason])).toEqual([
      ["legacy", "the product is incompatible"],
      ["offline", "the product is unreachable"],
    ]);
  });

  it("shows a product whose remote fails or is not a defineRoutes result as unavailable", async () => {
    const { loaded, unavailable } = await renderHost({
      products: [notes, product("wiki"), product("broken")],
      modules: {
        "fundus_notes/routes": { default: notesRoutes },
        "fundus_wiki/routes": { default: { createRoutes: () => [] } },
      },
    });
    expect(loaded.map((entry) => entry.product.slug)).toEqual(["notes"]);
    expect(unavailable.map((entry) => entry.product.slug)).toEqual(["wiki", "broken"]);
    expect(unavailable[0]?.reason).toMatch(/not a defineRoutes result/);
  });
  it("shows a product whose routes break the tree as unavailable and keeps the others", async () => {
    const duplicate = defineRoutes((parentRoute) => [
      createRoute({ getParentRoute: () => parentRoute, path: "same", component: NotebooksPage }),
      createRoute({ getParentRoute: () => parentRoute, path: "same", component: NotebooksPage }),
    ]);
    const { loaded, unavailable } = await renderHost({
      products: [notes, product("wiki")],
      modules: {
        "fundus_notes/routes": { default: notesRoutes },
        "fundus_wiki/routes": { default: duplicate },
      },
      path: "/notes/notebooks",
    });
    expect(loaded.map((entry) => entry.product.slug)).toEqual(["notes"]);
    expect(unavailable.map((entry) => entry.product.slug)).toEqual(["wiki"]);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Notebooks (notes)");
  });
});

describe("the layout", () => {
  it("shows the tenant, the user and, on the overview, its page and every product's pages", async () => {
    await renderHost({ products: [notes, product("legacy", { status: "incompatible", module: null })] });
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
      ["Shared", "/notes/shared"],
    ]);
    const cards = screen.getByRole("list", { name: "Products" });
    expect(within(cards).getByRole("link", { name: "Open Notes" }).getAttribute("href")).toBe("/notes");
    expect(within(cards).getByText("Unavailable")).toBeTruthy();
  });

  it("renders a product's pages below /<slug> with its own platform object", async () => {
    await renderHost({ products: [notes], path: "/notes/notebooks" });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Notebooks (notes)");
    const current = screen.getByRole("link", { name: "Notebooks" });
    expect(current.getAttribute("aria-current")).toBe("page");
  });

  it("keeps every product's navigation on a product's page until the switcher focuses the product", async () => {
    await renderHost({ products: [notes], path: "/notes/notebooks" });
    const navigation = screen.getByRole("navigation", { name: "Main" });
    const links = within(navigation)
      .getAllByRole("link")
      .map((link) => [link.textContent, link.getAttribute("href")]);
    expect(links).toEqual([
      ["Overview", "/"],
      ["Notebooks", "/notes/notebooks"],
      ["Shared", "/notes/shared"],
    ]);
  });

  it("speaks German", async () => {
    await renderHost({ products: [notes], language: "de" });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Willkommen, Ada");
    expect(screen.getByRole("link", { name: "Übersicht" })).toBeTruthy();
    expect(await screen.findByText("Neueste Notizen")).toBeTruthy();
    cleanup();
    await renderHost({ products: [notes], language: "de", path: "/notes/notebooks" });
    expect(screen.getByRole("link", { name: "Notizbücher" })).toBeTruthy();
  });

  it("says a product is unavailable instead of loading it", async () => {
    await renderHost({
      products: [product("legacy", { status: "incompatible", module: null })],
      path: "/legacy/anything",
    });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Legacy is unavailable");
  });

  it("does not find products the user may not use", async () => {
    await renderHost({ products: [notes], path: "/wiki" });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Page not found");
  });

  it("has no accessibility violations", async () => {
    await renderHost({ products: [notes, product("legacy", { status: "incompatible", module: null })] });
    await screen.findByTestId("recent-notes");
    const { violations } = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`)).toEqual([]);
  });
});

describe("plugin slots", () => {
  it("renders the fills of a slot with the platform object of the product that fills", async () => {
    await renderHost({ products: [notes] });
    expect((await screen.findByTestId("recent-notes")).textContent).toBe("Recent notes");
  });

  it("keeps a failing fill to itself and stays empty without fills", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await renderHost({
      products: [
        { ...notes, slotFills: [{ slot: PLATFORM_SLOTS.homeWidgets, expose: "./Missing", order: 0 }] },
      ],
    });
    expect(await screen.findByText("This part could not be shown.")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Welcome, Ada");
    cleanup();
    await renderHost({ products: [{ ...notes, slotFills: [] }] });
    expect(document.querySelector(`[data-slot-id="${PLATFORM_SLOTS.homeWidgets}"]`)).toBeNull();
  });
});

describe("reading the platform", () => {
  const answers: Record<string, unknown> = {
    "/api/platform/v1/auth/me?include=effectivePermissions": {
      data: {
        id: "01900000-0000-7310-8000-000000000000",
        attributes: { displayName: "Ada", email: "ada@example.com", locale: "de" },
        relationships: { effectivePermissions: { data: [{ type: "permissions", id: "notes.use" }] } },
      },
    },
    "/api/platform/v1/organization": {
      data: { id: "01900000-0001-7310-8000-000000000000", attributes: { name: "Kestrel Logistics" } },
    },
    "/api/platform/v1/organization/products?filter[usable]=true&page[size]=100": {
      data: [
        {
          id: "notes",
          attributes: {
            name: "Notes",
            version: "1.0.0",
            status: "available",
            localizedName: { en: "Notes", de: "Notizen" },
            module: notes.module,
            navigation: notes.navigation,
            slotFills: [],
          },
        },
      ],
      links: { next: null },
    },
  };
  const fetch = async (input: string | URL | Request) =>
    Response.json(answers[input instanceof Request ? input.url : input.toString()]);

  it("reads the session without the email address", async () => {
    const read = await readSession(fetch, "en-US");
    expect(read).toEqual({
      principal: { id: "01900000-0000-7310-8000-000000000000", type: "user", displayName: "Ada" },
      tenant: { id: "01900000-0001-7310-8000-000000000000", name: "Kestrel Logistics" },
      permissions: ["notes.use"],
      language: "de",
    });
  });

  it("reads the products the user may use", async () => {
    expect(await readProducts(fetch)).toEqual([
      { ...notes, name: { en: "Notes", de: "Notizen" }, slotFills: [] },
    ]);
  });
});
