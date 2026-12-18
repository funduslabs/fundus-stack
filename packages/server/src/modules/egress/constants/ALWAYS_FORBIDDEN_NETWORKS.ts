/**
 * Networks an outbound request of a service never reaches, whatever the
 * product allows: cloud metadata endpoints (`169.254.169.254`,
 * `fd00:ec2::254` and those outside link-local) with all of link-local, loopback and the unspecified
 * addresses. Private networks are not in it: a product that must reach
 * internal systems leaves them to the customer's firewalls and adds only
 * what it alone knows about (its own infrastructure) with `forbidden`.
 */
export const ALWAYS_FORBIDDEN_NETWORKS: readonly string[] = [
  "0.0.0.0/8",
  "127.0.0.0/8",
  "169.254.0.0/16",
  "::/128",
  "::1/128",
  "fe80::/10",
  "fd00:ec2::254/128",
  // Metadata services outside link-local: Google Cloud over IPv6, Alibaba Cloud, Oracle Cloud and
  // the Azure wire server.
  "fd20:ce::254/128",
  "100.100.100.200/32",
  "192.0.0.192/32",
  "168.63.129.16/32",
] as const;
