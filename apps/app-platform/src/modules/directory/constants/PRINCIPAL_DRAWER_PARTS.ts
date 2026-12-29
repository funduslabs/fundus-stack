import { ServiceAccountDrawerActions } from "../components/ServiceAccountDrawerActions.tsx";
import { ServiceAccountDrawerContent } from "../components/ServiceAccountDrawerContent.tsx";
import { TeamDrawerActions } from "../components/TeamDrawerActions.tsx";
import { TeamDrawerContent } from "../components/TeamDrawerContent.tsx";
import { UserDrawerActions } from "../components/UserDrawerActions.tsx";
import { UserDrawerContent } from "../components/UserDrawerContent.tsx";

/** What the drawer shows and offers for each kind of principal. */
export const PRINCIPAL_DRAWER_PARTS = {
  users: { Content: UserDrawerContent, Actions: UserDrawerActions },
  teams: { Content: TeamDrawerContent, Actions: TeamDrawerActions },
  "service-accounts": { Content: ServiceAccountDrawerContent, Actions: ServiceAccountDrawerActions },
} as const;
