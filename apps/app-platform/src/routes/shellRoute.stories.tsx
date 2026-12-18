import type { Meta } from "@storybook/react-vite";
import { ADMIN, MEMBER } from "../../test/fixtures/platformFixtures.ts";
import {
  at,
  openCommandMenu,
  openNotifications,
  routeMeta,
  type RouteStoryObj,
} from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Shell" } satisfies Meta;

export default meta;

/** The notifications in the top bar: 3 unread of 23, newest first, 10 a page; most link to the page they are about. */
export const Notifications: RouteStoryObj = {
  ...at({ path: "/", heading: "Welcome, Ada" }),
  play: openNotifications("Grace shared “Quarterly plan” with you"),
};

/** A user without notifications. */
export const NotificationsEmpty: RouteStoryObj = {
  ...at({ path: "/", heading: "Welcome, Ada" }, { notifications: "none" }),
  play: openNotifications("No notifications"),
};

/** The notifications cannot be read: the panel says so and offers to try again. */
export const NotificationsFailing: RouteStoryObj = {
  ...at({ path: "/", heading: "Welcome, Ada" }, { notifications: "failing" }),
  play: openNotifications("Try again"),
};

export const NotificationsInGerman: RouteStoryObj = {
  ...at({ path: "/", heading: "Willkommen, Ada" }, { persona: { ...ADMIN, locale: "de" } }),
  play: openNotifications("Alle als gelesen markieren"),
};

/** The command menu (⌘K or Ctrl+K): actions, pages and the account. */
export const CommandMenu: RouteStoryObj = {
  ...at({ path: "/", heading: "Welcome, Ada" }),
  play: openCommandMenu(),
};

/** Typing searches the platform: the user Ada and the role Admin, and the actions whose keywords say "add". */
export const CommandMenuSearch: RouteStoryObj = {
  ...at({ path: "/", heading: "Welcome, Ada" }),
  play: openCommandMenu("ad", "Roles"),
};

/** A member sees no actions they may not take and searches only the directory. */
export const CommandMenuAsMember: RouteStoryObj = {
  ...at({ path: "/", heading: "Welcome, Bob" }, { persona: MEMBER }),
  play: openCommandMenu("ca", "Users"),
};

export const CommandMenuInGerman: RouteStoryObj = {
  ...at({ path: "/", heading: "Willkommen, Ada" }, { persona: { ...ADMIN, locale: "de" } }),
  play: openCommandMenu("ad", "Benutzer"),
};
