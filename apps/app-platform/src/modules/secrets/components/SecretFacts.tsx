import {
  Card,
  CardContent,
  CardHeader,
  DescriptionList,
  type IDescriptionListItem,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useFormatTime } from "../hooks/useFormatTime.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretOverviewProps } from "../interfaces/ISecretOverviewProps.ts";
import { FolderLink } from "./FolderLink.tsx";
import { ReferenceText } from "./ReferenceText.tsx";
import { SecretChange } from "./SecretChange.tsx";

/**
 * What is known about a secret: its reference, folder, source, version and
 * last change. A source gives a version and a time only if it has them.
 *
 * @param props The secret and when it was read.
 * @returns The card.
 */
export function SecretFacts({ detail, retrievedAt }: ISecretOverviewProps): JSX.Element {
  const t = useSecretsText();
  const formatTime = useFormatTime();
  const { sourceName, description, version, createdAt, updatedAt } = detail.secret.attributes;
  const source =
    sourceName === undefined
      ? t("internal")
      : t("detailRetrieved", { source: sourceName, time: formatTime(retrievedAt) });
  const items: (IDescriptionListItem | undefined)[] = [
    { key: "reference", term: t("detailReference"), details: <ReferenceText detail={detail} /> },
    {
      key: "folder",
      term: t("detailFolder"),
      details: <FolderLink path={detail.path}>{detail.path}</FolderLink>,
    },
    { key: "source", term: t("detailSource"), details: source },
    description === undefined || description === ""
      ? undefined
      : { key: "description", term: t("detailDescription"), details: description },
    version === undefined
      ? undefined
      : { key: "version", term: t("detailVersion"), details: <span className="font-mono">{version}</span> },
    updatedAt === undefined
      ? undefined
      : { key: "updated", term: t("detailUpdated"), details: <SecretChange secret={detail.secret} /> },
    createdAt === undefined
      ? undefined
      : { key: "created", term: t("detailCreated"), details: formatTime(createdAt) },
  ];
  return (
    <Card>
      <CardHeader titleAs="h2" title={t("detailOverview")} />
      <CardContent>
        <DescriptionList items={items.filter((item) => item !== undefined)} />
      </CardContent>
    </Card>
  );
}
