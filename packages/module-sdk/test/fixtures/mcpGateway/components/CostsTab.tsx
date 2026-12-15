import { usePlatform } from "@fundusstack/module-sdk";
import type { JSX } from "react/jsx-runtime";

/** A tab of another module on the page of an MCP server. */
export function CostsTab({ serverId }: { readonly serverId: string }): JSX.Element {
  const { module } = usePlatform();
  return <p>{`Costs of ${serverId} by ${module.slug}`}</p>;
}
