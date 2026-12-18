import type { ICertificateAuthority } from "@fundusstack/platform-sdk";

/** Props of `CertificateSection`. */
export interface ICertificateSectionProps {
  /** The authority as the platform shows it. */
  readonly authority: ICertificateAuthority;
}
