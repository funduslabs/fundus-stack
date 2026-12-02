/**
 * Networks an outbound request of a service never reaches, whatever the
 * product allows: cloud metadata endpoints (`169.254.169.254`,
 * `fd00:ec2::254`) with all of link-local, loopback and the unspecified
 * addresses. Private networks are not in it: a product that must reach
 * internal systems leaves them to the customer's firewalls and adds only
 * what it alone knows about (its own infrastructure) with `forbidden`.
 */
export const alwaysForbiddenNetworks: readonly string[] = [
  "0.0.0.0/8",
  "127.0.0.0/8",
  "169.254.0.0/16",
  "::/128",
  "::1/128",
  "fe80::/10",
  "fd00:ec2::254/128",
];
