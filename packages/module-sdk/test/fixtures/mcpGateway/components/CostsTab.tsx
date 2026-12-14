import { usePlatform } from "@funduslabs/module-sdk";
import type { JSX } from "react/jsx-runtime";

/** A tab of another module on the page of an MCP server. */
export function CostsTab({ serverId }: { readonly serverId: string }): JSX.Element {
  const { product } = usePlatform();
  return <p>{`Costs of ${serverId} by ${product.slug}`}</p>;
}
