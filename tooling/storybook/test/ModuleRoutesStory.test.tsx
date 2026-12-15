import { defineRoutes, useLanguage, usePlatform } from "@fundusstack/module-sdk";
import { useQuery } from "@tanstack/react-query";
import { createRoute, Link, useSearch } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it } from "vitest";
import {
  createModuleStoryRouter,
  mockApiLoader,
  ModuleRoutesStory,
  uncoveredRoutes,
} from "@fundusstack/storybook";

afterEach(cleanup);

/** The module's own texts. */
const TITLES = { en: "Notebooks", de: "Notizbücher" } as const;

function NotebooksPage() {
  const { fetch } = usePlatform();
  const language = useLanguage();
  const { filter } = useSearch({ strict: false }) as { filter?: string };
  const { data } = useQuery({
    queryKey: ["notebooks"],
    queryFn: async () => (await (await fetch("/api/notes/v1/notebooks")).json()) as { names: string[] },
  });
  return (
    <>
      <h1>{TITLES[language]}</h1>
      <p>{`filter: ${filter ?? "none"}`}</p>
      <ul>
        {data?.names.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <Link to="/notes/notebooks/$notebookId" params={{ notebookId: "nb_1" }}>
        Open
      </Link>
    </>
  );
}

function NotebookPage() {
  return <h1>Notebook</h1>;
}

const routes = defineRoutes((parentRoute) => [
  createRoute({ getParentRoute: () => parentRoute, path: "/", component: NotebooksPage }),
  createRoute({
    getParentRoute: () => parentRoute,
    path: "notebooks/$notebookId",
    component: NotebookPage,
  }),
]);

const notebooks = http.get("*/api/notes/v1/notebooks", () => HttpResponse.json({ names: ["Ideas"] }));

describe("ModuleRoutesStory", () => {
  it("opens a module's page below its slug, with the API answered by the story's handlers", async () => {
    await mockApiLoader({ parameters: { mockApi: { handlers: { notebooks: [notebooks] } } } });
    render(<ModuleRoutesStory routes={routes} module={{ slug: "notes" }} path="/?filter=mine" />);

    expect(await screen.findByRole("heading", { name: "Notebooks" })).toBeDefined();
    expect(await screen.findByText("Ideas")).toBeDefined();
    expect(screen.getByText("filter: mine")).toBeDefined();

    fireEvent.click(screen.getByRole("link", { name: "Open" }));
    expect(await screen.findByRole("heading", { name: "Notebook" })).toBeDefined();
  });

  it("starts each story with its own handlers only, and an unanswered API request fails", async () => {
    await mockApiLoader({ parameters: { mockApi: { handlers: [notebooks] } } });
    await mockApiLoader({ parameters: {} });
    const { test } = createModuleStoryRouter({ routes, module: { slug: "notes" } });

    // MSW errors the request; depending on the runtime, the platform's fetch reports it as unreachable.
    await expect(test.platform.fetch("/api/notes/v1/notebooks")).rejects.toThrow(
      /is not served|could not be reached/u,
    );
  });
});

describe("uncoveredRoutes", () => {
  it("lists the pages no path opens", () => {
    const { router } = createModuleStoryRouter({ routes, module: { slug: "notes" } });

    expect(uncoveredRoutes(router, ["/notes"])).toEqual(["/notes/notebooks/$notebookId"]);
    expect(uncoveredRoutes(router, ["/notes?filter=mine", "/notes/notebooks/nb_7"])).toEqual([]);
  });
});
