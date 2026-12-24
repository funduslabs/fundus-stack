/**
 * How long after the filling of a demo ended it can be handed over at the
 * earliest. The last JWT for an invented person is valid 15 seconds
 * (`FILLER_JWT_SECONDS`) and accepted 5 seconds longer, so it has expired by
 * then, with 10 seconds left for clocks that differ.
 */
export const HAND_OVER_DELAY_SECONDS = 30;
