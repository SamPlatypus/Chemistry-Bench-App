import { createHashHistory, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { AppErrorComponent } from "@/lib/error-component";
import { previewPathRewrite } from "@/lib/preview-path-prefix";
import { routeTree } from "./routeTree.gen";

/**
 * Hash history so the WebView document stays on `/` (relative `./assets/*`
 * keep resolving) while routes live in the hash. Prerender has no `window`,
 * so the shell uses memory history with the same `/#/path` href shape.
 */
function capacitorHistory() {
  if (typeof window !== "undefined") return createHashHistory();
  const history = createMemoryHistory({ initialEntries: ["/"] });
  history.createHref = (href) => {
    const path = href.startsWith("/") ? href : `/${href}`;
    return `/#${path}`;
  };
  return history;
}

export function getRouter() {
  const capacitor = import.meta.env.VITE_CAPACITOR === "true";
  return createRouter({
    routeTree,
    ...(capacitor ? { history: capacitorHistory() } : {}),
    rewrite: previewPathRewrite(),
    defaultErrorComponent: AppErrorComponent,
  });
}
