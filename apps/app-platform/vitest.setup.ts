import { setupMockApi } from "@funduslabs/storybook/vitest";
import { setProjectAnnotations } from "@storybook/react-vite";
import preview from "./.storybook/preview.tsx";

// Stories rendered in tests get the loaders of Storybook's preview.
setProjectAnnotations(preview);

// MSW's server answers the stories' `parameters.mockApi.handlers`; an unanswered request below `/api/` fails.
setupMockApi();

// Browser APIs that jsdom lacks but Radix and sonner use.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub;
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => {};
window.scrollTo = () => {};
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
// axe probes canvas support, which jsdom does not implement.
HTMLCanvasElement.prototype.getContext = () => null;
