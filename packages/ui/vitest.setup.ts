import { setProjectAnnotations } from "@storybook/react-vite";
import preview from "./.storybook/preview.tsx";

// Stories rendered in tests get the same decorators as in Storybook.
setProjectAnnotations(preview);

// Browser APIs that jsdom lacks but Radix and cmdk use.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub;
if (typeof Element.prototype.scrollIntoView !== "function") Element.prototype.scrollIntoView = () => {};
if (typeof Element.prototype.hasPointerCapture !== "function")
  Element.prototype.hasPointerCapture = () => false;
if (typeof Element.prototype.releasePointerCapture !== "function")
  Element.prototype.releasePointerCapture = () => {};
window.matchMedia ??= (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
});
