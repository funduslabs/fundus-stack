import { type JSX, useState, useSyncExternalStore } from "react";
import { useDevHostText } from "../hooks/useDevHostText.ts";
import type { IDevHostPluginsProps } from "../interfaces/IDevHostPluginsProps.ts";

/**
 * The enabled plugins of the module for one extension point, with their
 * `meta`; a component plugin rendered with the props the developer enters,
 * as the owner of the extension point would.
 * @param props The test platform, the slug and the extension point.
 * @returns The section of the extension point.
 */
export function DevHostPlugins({ test, slug, extensionPoint }: IDevHostPluginsProps): JSX.Element {
  const resolved = useSyncExternalStore(test.registry.subscribe, () => test.registry.resolve(extensionPoint));
  const plugins = resolved.filter((plugin) => plugin.module.slug === slug);
  const t = useDevHostText();
  const [input, setInput] = useState("{}");
  const props = parseProps(input);
  return (
    <section
      aria-label={extensionPoint.id}
      style={{ borderTop: "1px solid GrayText", paddingBlock: "0.5rem" }}
    >
      <h2 style={{ fontSize: "1rem", margin: 0 }}>
        {t("extensionPoint", { id: extensionPoint.id, version: extensionPoint.version })}
      </h2>
      <p style={{ margin: "0.25rem 0" }}>{extensionPoint.description}</p>
      {extensionPoint.kind === "component" ? (
        <label style={{ display: "grid", gap: "0.25rem" }}>
          {t("props")}
          <textarea value={input} rows={2} onChange={(event) => setInput(event.target.value)} />
        </label>
      ) : null}
      {plugins.length === 0 ? <p>{t("noPlugin")}</p> : null}
      {plugins.map(({ key, meta, Component }) => (
        <article key={key} style={{ marginBlock: "0.5rem" }}>
          {meta === undefined ? null : (
            <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>{JSON.stringify(meta, null, 2)}</pre>
          )}
          {Component === undefined || props === undefined ? null : <Component {...props} />}
        </article>
      ))}
    </section>
  );
}

/** The props in `input`, or `undefined` unless it is a JSON object. */
function parseProps(input: string): object | undefined {
  try {
    const parsed: unknown = JSON.parse(input);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}
