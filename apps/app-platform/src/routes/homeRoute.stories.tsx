import type { Meta } from "@storybook/react-vite";
import { ADMIN, MEMBER, moduleOf, modules } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Home" } satisfies Meta;

export default meta;

export const Home = at({ path: "/", heading: "Welcome, Ada" });

export const HomeAsMember = at({ path: "/", heading: "Welcome, Bob" }, { persona: MEMBER });

/** A module that never answers: the console starts after 3 s without it, with every other module. */
export const ModuleNeverAnswers = at(
  { path: "/", heading: "Welcome, Ada" },
  { modules: [...modules, moduleOf("x-silent", "Silent", 4)] },
);

/** A module that arrives after the loading screen: its card and navigation join when it arrives. */
export const ModuleArrivesLate = at(
  { path: "/", heading: "Welcome, Ada" },
  { modules: [...modules, moduleOf("x-late", "Late", 4)] },
);

/** A module whose home widget is gone after an update: its place offers to reload. */
export const MissingFileAfterUpdate = at(
  { path: "/", heading: "Welcome, Ada" },
  { modules: [...modules, moduleOf("x-stale", "Stale", 4)] },
);

export const HomeInGerman = at(
  { path: "/", heading: "Willkommen, Ada" },
  { persona: { ...ADMIN, locale: "de" } },
);
