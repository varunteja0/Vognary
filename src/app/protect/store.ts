import type { Lang, UiKey } from "@/lib/supplier/i18n";
import type { PhotoRole, SupplierWorkspace } from "@/lib/supplier/workspace-types";

export const PHOTO_KEY: Record<PhotoRole, UiKey> = { seal: "photoSeal", load: "photoLoad", pod: "photoPod" };

const LANG_KEY = "vognary.lang";
const LANG_EVENT = "vognary-lang";

export function subscribeLang(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(LANG_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(LANG_EVENT, onChange);
  };
}

export function readStoredLang(): Lang | null {
  try {
    const value = window.localStorage.getItem(LANG_KEY);
    return value === "en" || value === "hi" ? value : null;
  } catch {
    return null;
  }
}

export const serverLang = (): Lang | null => null;

export function storeLang(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Private mode: the choice lasts until the tab closes.
  }
  window.dispatchEvent(new Event(LANG_EVENT));
}

export const VIEWS = ["week", "money", "cases", "files", "buyers", "patterns", "capture", "settings"] as const;
export type View = (typeof VIEWS)[number];
export type Route = { view: View; caseId: string | null };

export function subscribeHash(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}
export const readHash = () => window.location.hash;
export const serverHash = () => "";

export function parseRoute(hash: string): Route {
  const [view, caseId] = hash.replace(/^#/, "").split("/");
  if (!(VIEWS as readonly string[]).includes(view)) return { view: "week", caseId: null };
  return { view: view as View, caseId: view === "cases" && caseId && /^[0-9a-f-]{36}$/i.test(caseId) ? caseId : null };
}

export const routeHref = (route: Route) => `#${route.view}${route.caseId ? `/${route.caseId}` : ""}`;

export type Run = <T>(key: string, call: () => Promise<T>, okText?: (result: T) => string | null) => Promise<T | null>;

/** What every view needs from the shell. */
export type Ctx = {
  workspace: SupplierWorkspace;
  workspaceId: string;
  busy: string | null;
  run: Run;
  go: (route: Route) => void;
  canWrite: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  thump: string | null;
};
