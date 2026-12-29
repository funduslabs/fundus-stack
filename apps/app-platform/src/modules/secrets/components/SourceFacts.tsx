import {
  Card,
  CardContent,
  CardHeader,
  DescriptionList,
  type IDescriptionListItem,
  Link,
} from "@fundusstack/module-sdk/components";
import { ExternalLink } from "lucide-react";
import type { JSX } from "react";
import { useFormatTime } from "../hooks/useFormatTime.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISourceDetailProps } from "../interfaces/ISourceDetailProps.ts";
import { isHttpsUrl } from "../services/isHttpsUrl.ts";

/**
 * What the platform knows about a secret source, with the link to where
 * people configure it.
 *
 * @param props The source.
 * @returns The card.
 */
export function SourceFacts({ detail }: ISourceDetailProps): JSX.Element {
  const t = useSecretsText();
  const formatTime = useFormatTime();
  const { slug, url, isMtlsEnabled, configurationUrl, createdAt, updatedAt } = detail.source.attributes;
  const items: IDescriptionListItem[] = [
    { key: "slug", term: t.fixed("sourceSlug"), details: <span className="font-mono">{slug}</span> },
    { key: "url", term: t.fixed("sourceUrl"), details: <span className="break-all">{url}</span> },
    {
      key: "mtls",
      term: t.fixed("sourceMtls"),
      details: t.fixed(isMtlsEnabled === true ? "sourceMtlsOn" : "sourceMtlsOff"),
    },
    { key: "updated", term: t.fixed("detailUpdated"), details: formatTime(updatedAt) },
    { key: "created", term: t.fixed("detailCreated"), details: formatTime(createdAt) },
  ];
  const configure = typeof configurationUrl === "string" && isHttpsUrl(configurationUrl) && (
    <Link href={configurationUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
      {t.fixed("sourceConfigure")} <ExternalLink aria-hidden className="size-4" />
    </Link>
  );
  return (
    <Card>
      <CardHeader titleAs="h2" title={t.fixed("detailOverview")} actions={configure} />
      <CardContent>
        <DescriptionList items={items} />
      </CardContent>
    </Card>
  );
}
