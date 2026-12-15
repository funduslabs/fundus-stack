import {
  defineExtensionPoint,
  defineModule,
  definePlugin,
  platformHomeWidgets,
  type,
  usePlatform,
  usePlugin,
} from "@fundusstack/module-sdk";
import { createPluginRegistry, PluginRegistryProvider } from "@fundusstack/module-sdk/host";
import { act, render, renderHook, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { register, testRegistry, USER } from "./registryHelpers.ts";

const formatter = defineExtensionPoint({
  id: "notes.formatter",
  version: 1,
  kind: "value",
  isMultiple: false,
  description: "Formats a note.",
  value: type<(text: string) => string>(),
});

function Widget() {
  return <p>{`Widget of ${usePlatform().module.slug}`}</p>;
}

function Crashing(): ReactNode {
  throw new Error("broken");
}

function Widgets() {
  return usePlugin(platformHomeWidgets).map(({ key, Component }) => (
    <div key={key} data-testid={key}>
      <Component />
    </div>
  ));
}

const widgets = (slug: string, load: () => Promise<unknown>) =>
  defineModule({
    slug,
    version: "1.0.0",
    platform: "^3",
    // A module built without types may load anything.
    plugins: [
      definePlugin(platformHomeWidgets, { load: () => load().then(() => Widget) }),
      definePlugin(platformHomeWidgets, { load: () => Promise.resolve(Widget) }),
    ],
  });

describe("usePlugin", () => {
  it("returns a list or a single plugin, and nothing without a registry", () => {
    expect(renderHook(() => usePlugin(platformHomeWidgets)).result.current).toEqual([]);
    expect(renderHook(() => usePlugin(formatter)).result.current).toBeUndefined();
  });

  it("renders component plugins in a loading state, an error boundary and the platform context of their module", async () => {
    const registry = testRegistry();
    let finish: (() => void) | undefined;
    await register(
      registry,
      widgets("notes", () => new Promise<void>((resolve) => (finish = resolve))),
      { position: 0 },
    );
    await register(
      registry,
      widgets("x-crash", () => Promise.resolve()),
      { position: 1 },
    );
    await register(
      registry,
      defineModule({
        slug: "x-broken",
        version: "1.0.0",
        platform: "^3",
        plugins: [
          definePlugin(platformHomeWidgets, { load: () => Promise.resolve(Crashing) }),
          definePlugin(platformHomeWidgets, { load: () => Promise.reject(new Error("unreachable")) }),
          definePlugin(platformHomeWidgets, {
            load: () => Promise.resolve(Widget).then(() => ({ notAComponent: true }) as never),
          }),
        ],
      }),
      { position: 2 },
    );
    const { container } = render(
      <PluginRegistryProvider registry={registry}>
        <Widgets />
      </PluginRegistryProvider>,
    );
    expect(await screen.findAllByText("Widget of x-crash")).toHaveLength(2);
    expect(screen.getByTestId("notes:0").querySelector("[data-plugin-state=loading]")).not.toBeNull();
    for (const key of ["x-broken:0", "x-broken:1", "x-broken:2"]) {
      expect(screen.getByTestId(key).querySelector("[data-plugin-state=failed]")).not.toBeNull();
    }
    await act(async () => finish?.());
    expect(screen.getByTestId("notes:0").textContent).toBe("Widget of notes");
    expect(container.querySelectorAll("p")).toHaveLength(4);
  });

  it("uses the fallbacks of the host", async () => {
    const registry = createPluginRegistry({
      platformVersion: "3.2.1",
      context: { ...USER, permissions: [] },
      fallbacks: { Failed: () => <p>Failed</p> },
    });
    await register(
      registry,
      defineModule({
        slug: "x-broken",
        version: "1.0.0",
        platform: "^3",
        plugins: [definePlugin(platformHomeWidgets, { load: () => Promise.resolve(Crashing) })],
      }),
    );
    render(
      <PluginRegistryProvider registry={registry}>
        <Widgets />
      </PluginRegistryProvider>,
    );
    expect(await screen.findByText("Failed")).toBeTruthy();
  });

  it("returns the value of a value plugin and updates when the plugins change", async () => {
    const registry = testRegistry();
    await register(
      registry,
      defineModule({ slug: "notes", version: "1.0.0", platform: "^3", extensionPoints: [formatter] }),
    );
    await register(
      registry,
      defineModule({
        slug: "x-upper",
        version: "1.0.0",
        platform: "^3",
        plugins: [
          definePlugin(formatter, {
            isEnabled: ({ permissions }) => permissions.has("x-upper.use"),
            load: () => Promise.resolve((text: string) => text.toUpperCase()),
          }),
        ],
      }),
      { position: 1 },
    );
    const { result } = renderHook(() => usePlugin(formatter), {
      wrapper: ({ children }) => (
        <PluginRegistryProvider registry={registry}>{children}</PluginRegistryProvider>
      ),
    });
    expect(result.current).toBeUndefined();
    act(() => registry.setContext({ ...USER, permissions: ["x-upper.use"] }));
    expect(result.current?.module).toEqual({ slug: "x-upper", name: "Module x-upper" });
    expect((await result.current?.load())?.("note")).toBe("NOTE");
  });
});
