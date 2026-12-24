import { z } from "zod";

/**
 * `platform.reservedHosts`: the host names no tenant address may have, because
 * the installation uses them for its own hosts. An entry without a dot is a
 * label under `baseDomain` (`www` reserves `www.<baseDomain>`) and under
 * `demos.baseDomain`, an entry with a dot a full host name; neither has a port, and every port of it is reserved.
 * The list replaces the default, so a list of its own repeats the defaults it
 * keeps; `[]` reserves nothing but the operator address and the hosts of
 * `platform.serviceAddresses`, which stay reserved without being listed.
 */
export const reservedHostsSchema = z
  .array(
    z
      .string()
      .max(253)
      .regex(/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/u),
  )
  .default([
    // Names an installation commonly uses next to its tenants: its website, mail, an API, an admin console.
    "www",
    "mail",
    "smtp",
    "api",
    "admin",
    "operator",
    // The development cluster of Fundus Cloud: its mail catcher and the smoke test of its Ingress.
    "mailpit",
    "smoke",
  ]);
