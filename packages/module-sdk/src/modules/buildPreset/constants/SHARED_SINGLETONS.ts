/**
 * The strict singletons of the module contract, with the import paths that
 * must resolve to the same instance. The host provides them; a module never
 * brings a copy of its own, and everything else is bundled into the module.
 */
export const SHARED_SINGLETONS = {
  react: ["react", "react/jsx-runtime", "react/jsx-dev-runtime"],
  "react-dom": ["react-dom", "react-dom/client"],
  "@tanstack/react-router": ["@tanstack/react-router"],
  "@tanstack/react-query": ["@tanstack/react-query"],
  "@fundusstack/ui": ["@fundusstack/ui"],
  "@fundusstack/module-sdk": ["@fundusstack/module-sdk"],
} as const;
