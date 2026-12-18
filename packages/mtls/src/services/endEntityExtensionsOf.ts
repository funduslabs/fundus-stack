import type { Extension } from "@peculiar/x509";
import type { IEndEntityExtensionsOfArgs } from "../interfaces/IEndEntityExtensionsOfArgs.ts";
import { loadX509 } from "./loadX509.ts";

/**
 * The extensions of an end-entity certificate: no authority, a key for
 * signatures, the extended key usages of its usages, its alternative
 * names and the key identifiers that link it to its authority.
 *
 * @param args - The arguments of the issue, the authority's certificate and the new public key.
 * @returns The extensions.
 */
export async function endEntityExtensionsOf(args: IEndEntityExtensionsOfArgs): Promise<Extension[]> {
  const {
    AuthorityKeyIdentifierExtension,
    BasicConstraintsExtension,
    ExtendedKeyUsage,
    ExtendedKeyUsageExtension,
    KeyUsageFlags,
    KeyUsagesExtension,
    SubjectAlternativeNameExtension,
    SubjectKeyIdentifierExtension,
  } = await loadX509();
  const { dnsNames = [], ipAddresses = [], uris = [], usages } = args.args;
  const names = [
    ...dnsNames.map((value) => ({ type: "dns" as const, value })),
    ...ipAddresses.map((value) => ({ type: "ip" as const, value })),
    ...uris.map((value) => ({ type: "url" as const, value })),
  ];
  const extensions: Extension[] = [
    new BasicConstraintsExtension(false, undefined, true),
    new KeyUsagesExtension(KeyUsageFlags.digitalSignature, true),
    new ExtendedKeyUsageExtension(
      usages.map((usage) => (usage === "server" ? ExtendedKeyUsage.serverAuth : ExtendedKeyUsage.clientAuth)),
    ),
    await SubjectKeyIdentifierExtension.create(args.publicKey),
    await AuthorityKeyIdentifierExtension.create(args.issuer, false),
  ];
  if (names.length > 0) extensions.push(new SubjectAlternativeNameExtension(names));
  return extensions;
}
