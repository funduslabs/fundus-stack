import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { SourceView } from "./SourceView.tsx";

/**
 * One secret source. Needs `platform.manage_secrets`; without it the page is not found.
 *
 * @returns The page.
 */
export function SourcePage(): JSX.Element {
  const canManage = useHolds(PLATFORM_PERMISSIONS.manageSecrets);
  const { sourceId } = useParams({ strict: false });
  if (!canManage || sourceId === undefined) return <NotFoundPage />;
  return <SourceView key={sourceId} sourceId={sourceId} />;
}
