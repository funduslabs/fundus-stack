import { Link, Outlet } from "@tanstack/react-router";
import { type JSX, useEffect } from "react";
import { platformNavigationItems } from "../extensionPoints/platformNavigationItems.ts";
import { PLATFORM_EXTENSION_POINTS } from "../constants/PLATFORM_EXTENSION_POINTS.ts";
import { useDevHostText } from "../hooks/useDevHostText.ts";
import { useLanguage } from "../hooks/useLanguage.ts";
import { usePlugin } from "../hooks/usePlugin.ts";
import { useTheme } from "../hooks/useTheme.ts";
import type { IDevHostLayoutProps } from "../interfaces/IDevHostLayoutProps.ts";
import { DevHostPlugins } from "./DevHostPlugins.tsx";
import { DevHostSettings } from "./DevHostSettings.tsx";

/**
 * The page of the development host: the settings of the test user, every
 * problem the checks of the host found, the module's navigation, its pages
 * and its plugins for the command menu, the home page and the extension
 * points of other modules.
 * @param props The loaded module and why its pages could not be mounted.
 * @returns The layout around the current page.
 */
export function DevHostLayout({ loaded, pagesError }: IDevHostLayoutProps): JSX.Element {
  const { test, slug, module, error, extensionPoints } = loaded;
  const language = useLanguage();
  const theme = useTheme();
  const t = useDevHostText();
  const items = usePlugin(platformNavigationItems).filter((item) => item.module.slug === slug);
  // A defective module is both the error of its registration and a problem of the registry: show it once.
  const problems = new Set(
    [error, pagesError, ...test.registry.problems().map(({ reason }) => reason)].filter(
      (problem) => problem !== undefined,
    ),
  );
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [language, theme]);
  return (
    <div style={{ display: "grid", gap: "1rem", padding: "1rem", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ display: "grid", gap: "0.5rem" }}>
        <h1 style={{ fontSize: "1.25rem", margin: 0 }}>
          {module === undefined
            ? t("title", { slug })
            : t("titleWithVersion", { slug, version: module.version })}
        </h1>
        <DevHostSettings test={test} slug={slug} />
      </header>
      {[...problems].map((problem) => (
        <p
          key={problem}
          role="alert"
          style={{ margin: 0, padding: "0.5rem", border: "1px solid CanvasText" }}
        >
          {problem}
        </p>
      ))}
      <nav aria-label={t("navigation")} style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        <Link to="/">{t("home")}</Link>
        {items.map(({ key, meta }) => (
          <Link key={key} to={`/${slug}${meta.path}`}>
            {meta.label[language]}
          </Link>
        ))}
      </nav>
      <main style={{ borderBlock: "1px solid GrayText", paddingBlock: "1rem" }}>
        <Outlet />
      </main>
      <aside aria-label={t("plugins")} style={{ display: "grid", gap: "0.5rem" }}>
        {[...shownHostExtensionPoints(), ...extensionPoints].map((extensionPoint) => (
          <DevHostPlugins
            key={`${extensionPoint.id}@${extensionPoint.version}`}
            test={test}
            slug={slug}
            extensionPoint={extensionPoint}
          />
        ))}
      </aside>
    </div>
  );
}

/** The extension points of the host that the layout shows apart from pages and navigation. */
function shownHostExtensionPoints(): (typeof PLATFORM_EXTENSION_POINTS)[number][] {
  return PLATFORM_EXTENSION_POINTS.filter(
    ({ id }) => id === "platform.command-menu.commands" || id === "platform.home.widgets",
  );
}
