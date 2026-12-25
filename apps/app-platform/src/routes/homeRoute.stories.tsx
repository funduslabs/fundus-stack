import type { Meta } from "@storybook/react-vite";
import { ADMIN, MEMBER, moduleOf, modules, modulesWithTour } from "../../test/fixtures/platformFixtures.ts";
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

/** A demo whose modules offer a tour. */
const DEMO_WITH_TOUR = {
  modules: modulesWithTour,
  demoMode: { status: "active", offFeatures: [] },
} as const;

/** The owner of a demo is asked once whether they want the tour. */
export const TourOffered = at(
  { path: "/", heading: "Welcome, Ada", dialog: "How would you like to start?" },
  { ...DEMO_WITH_TOUR, tourChoice: "asked" },
);

export const TourOfferedInGerman = at(
  { path: "/", heading: "Willkommen, Ada", dialog: "Wie möchten Sie beginnen?" },
  { ...DEMO_WITH_TOUR, tourChoice: "asked", persona: { ...ADMIN, locale: "de" } },
);

/** The answer cannot be stored: the owner goes on all the same. */
export const TourAnswerNotStored = at(
  { path: "/", heading: "Welcome, Ada", dialog: "How would you like to start?" },
  { ...DEMO_WITH_TOUR, tourChoice: "read-only" },
);

/** The next sign-in, after the owner chose to explore: no question, the tour is in the menus. */
export const TourAnswered = at(
  { path: "/", heading: "Welcome, Ada" },
  { ...DEMO_WITH_TOUR, tourChoice: "exploration" },
);

/** A colleague the owner invited: no question, the tour is in the menus. */
export const TourAsColleague = at(
  { path: "/", heading: "Welcome, Bob" },
  { ...DEMO_WITH_TOUR, persona: MEMBER },
);

/** The platform does not say whether to ask: no question. */
export const TourChoiceUnknown = at(
  { path: "/", heading: "Welcome, Ada" },
  { ...DEMO_WITH_TOUR, tourChoice: "failing" },
);

/** An owner who would be asked, in a demo whose modules offer no tour: nothing of a tour. */
export const DemoWithoutTour = at(
  { path: "/", heading: "Welcome, Ada" },
  { demoMode: DEMO_WITH_TOUR.demoMode, tourChoice: "asked" },
);

/** A customer: nothing of a tour, although a module offers one. */
export const TourInCustomerTenant = at(
  { path: "/", heading: "Welcome, Ada" },
  { modules: modulesWithTour, tourChoice: "asked" },
);

/** The platform does not say whether this is a demo: nothing of a tour. */
export const TourInUnknownMode = at(
  { path: "/", heading: "Welcome, Ada" },
  { modules: modulesWithTour, tourChoice: "asked", demoMode: { status: "unknown" } },
);
