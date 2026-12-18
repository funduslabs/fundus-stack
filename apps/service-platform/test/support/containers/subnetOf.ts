import { getContainerRuntimeClient, type StartedNetwork } from "testcontainers";

/**
 * The subnet of the run's network in CIDR notation: the addresses of the
 * gateways, which the platform trusts as proxies (`http.trustedProxies`).
 */
export async function subnetOf(network: StartedNetwork): Promise<string> {
  const client = await getContainerRuntimeClient();
  const info = await client.container.dockerode.getNetwork(network.getId()).inspect();
  const subnet = (info as { readonly IPAM?: { readonly Config?: readonly { readonly Subnet?: string }[] } })
    .IPAM?.Config?.[0]?.Subnet;
  if (subnet === undefined) throw new Error(`The network ${network.getName()} has no subnet.`);
  return subnet;
}
