import { defineRoutes, usePlatform } from "@funduslabs/module-sdk";
import { Page, PageHeader } from "@funduslabs/ui";
import { createRoute } from "@tanstack/react-router";
import type { FederationRuntime } from "../bootstrap/loadProducts.ts";

function NotebooksPage() {
  const { i18n } = usePlatform();
  return (
    <Page>
      <PageHeader title={i18n.t("notebooks")} description={i18n.t("description")} />
    </Page>
  );
}

function RecentNotes() {
  const { i18n } = usePlatform();
  return <p>{i18n.t("recent")}</p>;
}

/** The `./routes` of the sample product `notes`, as its remote would export it. */
const notesRoutes = defineRoutes(
  (parentRoute) => [createRoute({ getParentRoute: () => parentRoute, path: "/", component: NotebooksPage })],
  {
    translations: {
      en: { notebooks: "Notebooks", description: "A page of the sample product.", recent: "Recent notes" },
      de: {
        notebooks: "Notizbücher",
        description: "Eine Seite des Beispielprodukts.",
        recent: "Neueste Notizen",
      },
    },
  },
);

/** What the remote `fundus_notes` exposes. */
const exposed: Record<string, unknown> = {
  "fundus_notes/routes": { default: notesRoutes },
  "fundus_notes/RecentNotes": { default: RecentNotes },
};

/**
 * A Module Federation runtime that serves the sample product `notes`
 * (its routes and its fill of `platform.home.widgets`) from memory; any
 * other remote fails to load, as an unreachable one would.
 */
export const sampleFederation: FederationRuntime = {
  registerRemotes: () => {},
  loadRemote: async <T,>(id: string) => {
    if (!(id in exposed)) throw new Error(`${id} cannot be loaded`);
    return exposed[id] as T;
  },
};
