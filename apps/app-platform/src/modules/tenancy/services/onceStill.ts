/** For how many frames in a row the position must stay the same. */
const STILL_FRAMES = 4;

/**
 * Calls back once an area no longer scrolls; almost at once if it does not
 * scroll at all.
 *
 * @param body The scrolling area.
 * @param onStill What to do then.
 * @returns Stops waiting.
 */
export function onceStill(body: Element, onStill: () => void): () => void {
  let top = body.scrollTop;
  let still = 0;
  const check = (): void => {
    still = body.scrollTop === top ? still + 1 : 0;
    top = body.scrollTop;
    if (still >= STILL_FRAMES) onStill();
    else frame = requestAnimationFrame(check);
  };
  let frame = requestAnimationFrame(check);
  return () => cancelAnimationFrame(frame);
}
