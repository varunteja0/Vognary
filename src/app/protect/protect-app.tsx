"use client";

import { Suspense, lazy, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  CalendarDays,
  Camera,
  ChartNoAxesColumn,
  Ellipsis,
  FolderOpen,
  HandCoins,
  Handshake,
  Info,
  Languages,
  Settings,
  Stamp as StampIcon,
  type LucideIcon,
} from "lucide-react";
import { t, type Lang, type UiKey } from "@/lib/supplier/i18n";
import { decodeWire } from "@/lib/supplier/wire";
import { TRIAL_DAYS, type SupplierWorkspace } from "@/lib/supplier/workspace-types";
import { VognaryMark } from "../brand";
import { ApiError, callSupplier } from "./api";
import { CasesView } from "./cases";
import { MoneyView } from "./money";
import {
  parseRoute,
  readHash,
  readStoredLang,
  routeHref,
  serverHash,
  serverLang,
  storeLang,
  subscribeHash,
  subscribeLang,
  type Ctx,
  type Route,
  type View,
} from "./store";
import { LangContext } from "./ui";
import { WeekView } from "./week";
import s from "./protect.module.css";

// The first screen ships Week, Money and Cases. The rest, with their styles, load on idle or on first visit.
// They are hash routes, so the server never renders them.
const loadFiles = () => import("./files");
const loadBuyers = () => import("./buyers");
const loadPatterns = () => import("./patterns");
const loadCapture = () => import("./capture-list");
const loadSettings = () => import("./settings");

function ViewLoading() {
  return <div className={s.view} aria-busy="true" />;
}

const FilesView = lazy(() => loadFiles().then(m => ({ default: m.FilesView })));
const BuyersView = lazy(() => loadBuyers().then(m => ({ default: m.BuyersView })));
const PatternsView = lazy(() => loadPatterns().then(m => ({ default: m.PatternsView })));
const CaptureView = lazy(() => loadCapture().then(m => ({ default: m.CaptureView })));
const SettingsView = lazy(() => loadSettings().then(m => ({ default: m.SettingsView })));

/** Moves focus to the view title, waiting a few frames for a view that is still loading. */
function focusTitle(): () => void {
  let frame = 0;
  let tries = 0;
  const attempt = () => {
    const title = document.getElementById("protect-title");
    if (title) title.focus();
    else if (++tries < 120) frame = requestAnimationFrame(attempt);
  };
  attempt();
  return () => cancelAnimationFrame(frame);
}

const NAV: { view: View; key: UiKey; short?: UiKey; icon: LucideIcon; primary: boolean }[] = [
  { view: "week", key: "navHome", icon: CalendarDays, primary: true },
  { view: "money", key: "navMoney", short: "navMoneyShort", icon: HandCoins, primary: true },
  { view: "cases", key: "navCases", icon: StampIcon, primary: true },
  { view: "files", key: "navFiles", icon: FolderOpen, primary: true },
  { view: "buyers", key: "navBuyers", icon: Handshake, primary: false },
  { view: "patterns", key: "navPatterns", icon: ChartNoAxesColumn, primary: false },
  { view: "capture", key: "navCapture", icon: Camera, primary: false },
  { view: "settings", key: "navSettings", icon: Settings, primary: false },
];

export function ProtectApp({ initial, workspaceId }: { initial: string; workspaceId: string }) {
  const [workspace, setWorkspace] = useState(() => decodeWire(initial) as SupplierWorkspace);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [thump, setThump] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const stored = useSyncExternalStore(subscribeLang, readStoredLang, serverLang);
  const lang: Lang = stored ?? workspace.settings.language;
  const route = parseRoute(useSyncExternalStore(subscribeHash, readHash, serverHash));
  const tx = useCallback((key: UiKey) => t(lang, key), [lang]);

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    return focusTitle();
  }, [route.view, route.caseId]);

  useEffect(() => {
    const warm = () => {
      for (const load of [loadFiles, loadBuyers, loadPatterns, loadCapture, loadSettings]) void load().catch(() => undefined);
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(warm, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(warm, 1500);
    return () => clearTimeout(id);
  }, []);

  const go = useCallback((next: Route) => {
    setMoreOpen(false);
    const href = routeHref(next);
    if (window.location.hash === href) focusTitle();
    else window.location.hash = href;
  }, []);

  const run = useCallback(async <T,>(key: string, call: () => Promise<T>, okText?: (result: T) => string | null): Promise<T | null> => {
    setBusy(key);
    setNotice(null);
    try {
      const result = await call();
      const next = (result as { workspace?: SupplierWorkspace } | null)?.workspace;
      if (next) setWorkspace(next);
      const text = okText?.(result) ?? null;
      if (text) setNotice({ tone: "ok", text });
      return result;
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        try {
          setWorkspace(await callSupplier<SupplierWorkspace>(workspaceId, "GET", "/api/supplier/workspace"));
        } catch {
          // Keep what is on screen; the notice still says to try again.
        }
        setNotice({ tone: "error", text: t(lang, "reloaded") });
      } else {
        const message = error instanceof ApiError && error.status !== 0 && error.status < 500 && error.message ? error.message : t(lang, "somethingWrong");
        setNotice({ tone: "error", text: message });
      }
      return null;
    } finally {
      setBusy(null);
    }
  }, [lang, workspaceId]);

  const ctx: Ctx = {
    workspace,
    workspaceId,
    busy,
    run,
    go,
    canWrite: workspace.role !== "viewer",
    isAdmin: workspace.role === "admin" || workspace.role === "owner",
    isOwner: workspace.role === "owner",
    thump,
  };
  const markCase = useCallback((caseId: string) => setThump(caseId), []);

  const badges: Partial<Record<View, number>> = {
    money: workspace.digest.actions,
    cases: workspace.cases.filter(item => item.status === "open").length,
  };
  const trial = workspace.trialDay === null
    ? tx("trialNotStarted")
    : workspace.trialDay > TRIAL_DAYS ? tx("trialEnded") : `${tx("trialDay")} ${workspace.trialDay} / ${TRIAL_DAYS}`;
  const trialShare = workspace.trialDay === null ? 0 : Math.min(100, Math.round((workspace.trialDay / TRIAL_DAYS) * 100));

  const link = (item: (typeof NAV)[number], className: string, compact = false) => {
    const Icon = item.icon;
    const count = badges[item.view] ?? 0;
    return (
      <a
        key={item.view}
        className={className}
        href={`#${item.view}`}
        aria-current={route.view === item.view ? "page" : undefined}
        onClick={() => setMoreOpen(false)}
      >
        <Icon size={20} strokeWidth={2} aria-hidden />
        <span>{tx(compact && item.short ? item.short : item.key)}</span>
        {count > 0 ? <b className={s.count} aria-label={`(${count})`}>{count}</b> : null}
      </a>
    );
  };

  return (
    <LangContext.Provider value={lang}>
      <div className={s.app} lang={lang}>
        <header className={s.top}>
          <a className={s.logo} href="#week"><VognaryMark size={28} mono />Vognary <span>{tx("brandPill")}</span></a>
          {workspace.settings.businessName ? <span className={s.business}>{workspace.settings.businessName}</span> : null}
          <span className={s.trial} title={trial}>
            <span className={s.trialText}>{trial}</span>
            {workspace.trialDay !== null ? <span className={s.trialMeter} aria-hidden><i style={{ width: `${trialShare}%` }} /></span> : null}
          </span>
          <button type="button" className={s.langToggle} onClick={() => storeLang(lang === "en" ? "hi" : "en")}>
            <Languages size={18} aria-hidden /> {tx("language")}
          </button>
        </header>
        <p className={s.strip}><Info size={16} aria-hidden /> {tx("syntheticOnly")}{workspace.role === "viewer" ? ` ${tx("viewerNote")}` : ""}</p>

        <nav className={s.tabs} aria-label="Vognary">
          {NAV.map(item => link(item, s.tab))}
        </nav>

        <main className={s.sheet}>
          {route.view === "week" ? <WeekView ctx={ctx} onCase={markCase} /> : null}
          {route.view === "money" ? <MoneyView ctx={ctx} onCase={markCase} /> : null}
          {route.view === "cases" ? <CasesView ctx={ctx} caseId={route.caseId} onCase={markCase} /> : null}
          <Suspense fallback={<ViewLoading />}>
            {route.view === "files" ? <FilesView ctx={ctx} /> : null}
            {route.view === "buyers" ? <BuyersView ctx={ctx} /> : null}
            {route.view === "patterns" ? <PatternsView ctx={ctx} /> : null}
            {route.view === "capture" ? <CaptureView ctx={ctx} /> : null}
            {route.view === "settings" ? <SettingsView ctx={ctx} /> : null}
          </Suspense>
        </main>

        <nav className={s.dock} aria-label={tx("navMore")}>
          {NAV.filter(item => item.primary).map(item => link(item, s.dockLink, true))}
          <div className={s.moreWrap}>
            <button
              type="button"
              className={s.dockLink}
              aria-expanded={moreOpen}
              aria-controls="protect-more"
              aria-current={NAV.some(item => !item.primary && item.view === route.view) ? "page" : undefined}
              onClick={() => setMoreOpen(open => !open)}
            >
              <Ellipsis size={20} aria-hidden /><span>{tx("navMore")}</span>
            </button>
            <div id="protect-more" className={s.moreMenu} hidden={!moreOpen}>
              {NAV.filter(item => !item.primary).map(item => link(item, s.moreLink))}
            </div>
          </div>
        </nav>

        <p className={s.notice} role="status" aria-live="polite" data-tone={notice?.tone}>
          {notice ? <span>{notice.text}</span> : null}
          {notice ? <button type="button" className={s.noticeClose} onClick={() => setNotice(null)} aria-label={tx("cancel")}>×</button> : null}
        </p>
      </div>
    </LangContext.Provider>
  );
}
