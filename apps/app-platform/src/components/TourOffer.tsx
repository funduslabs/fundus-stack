import type { JSX } from "react";
import { useTourChoice } from "../hooks/useTourChoice.ts";
import { useTours } from "../hooks/useTours.ts";
import { TourOfferDialog } from "./TourOfferDialog.tsx";

/**
 * Asks the owner of a demo once whether they want the first tour the modules
 * offer. Nothing for everyone else, without a tour, and while the platform
 * has not said whether to ask.
 *
 * @returns The question, or `null`.
 */
export function TourOffer(): JSX.Element | null {
  const [tour] = useTours();
  const { state, answer } = useTourChoice();
  if (tour === undefined || state?.isAsked !== true) return null;
  return (
    <TourOfferDialog tour={tour} onAnswer={(choice) => (choice === "tour" ? tour.start() : answer(choice))} />
  );
}
