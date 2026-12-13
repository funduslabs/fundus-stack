import { usePlatform } from "@funduslabs/module-sdk";

/** A tab of another module on the page of an MCP server. */
export function CostsTab({ serverId }: { readonly serverId: string }) {
  const { product } = usePlatform();
  return <p>{`Costs of ${serverId} by ${product.slug}`}</p>;
}
