"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowLeft, Camera, CloudOff, CloudUpload, Languages, RefreshCw, Trash2 } from "lucide-react";
import { t, type Lang, type UiKey } from "@/lib/supplier/i18n";
import { PHOTO_ROLES, type PhotoRole } from "@/lib/supplier/workspace-types";
import { VognaryMark } from "../../brand";
import { ApiError, callSupplier } from "../api";
import { PHOTO_KEY, readStoredLang, serverLang, storeLang, subscribeLang } from "../store";
import { compressPhoto } from "./compress";
import { dispatchForm, listQueued, putQueued, removeQueued, type QueuedDispatch } from "./queue";
import s from "./capture.module.css";

type Props = { workspaceId: string; businessName: string; defaultLang: Lang; canWrite: boolean };
type Photo = { blob: Blob; url: string };
type Fields = { invoiceNo: string; cartons: string; vehicleNo: string; transporter: string; place: string; sealNo: string };

const EMPTY: Fields = { invoiceNo: "", cartons: "", vehicleNo: "", transporter: "", place: "", sealNo: "" };
const TEXT_FIELDS: { name: keyof Fields; key: UiKey; mono?: boolean; numeric?: boolean }[] = [
  { name: "cartons", key: "cartons", numeric: true },
  { name: "vehicleNo", key: "vehicleNo", mono: true },
  { name: "transporter", key: "transporter" },
  { name: "place", key: "place" },
  { name: "sealNo", key: "sealNo", mono: true },
];

function subscribeOnline(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

export function CaptureApp({ workspaceId, businessName, defaultLang, canWrite }: Props) {
  const lang = useSyncExternalStore(subscribeLang, readStoredLang, serverLang) ?? defaultLang;
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const tx = useCallback((key: UiKey) => t(lang, key), [lang]);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [photos, setPhotos] = useState<Partial<Record<PhotoRole, Photo>>>({});
  const [working, setWorking] = useState<PhotoRole | "save" | "upload" | null>(null);
  const [queue, setQueue] = useState<QueuedDispatch[]>([]);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [invoiceMissing, setInvoiceMissing] = useState(false);
  const flushing = useRef(false);
  const photosRef = useRef(photos);

  /** Uploads everything waiting on this phone. Kept items stay until the server accepts them. */
  const flush = useCallback(async (): Promise<number> => {
    if (flushing.current) return 0;
    flushing.current = true;
    let uploaded = 0;
    try {
      const items = await listQueued(workspaceId);
      for (const item of items) {
        try {
          await callSupplier(workspaceId, "POST", "/api/supplier/dispatches", dispatchForm(item));
          await removeQueued(item.clientId);
          uploaded += 1;
        } catch (error) {
          if (!(error instanceof ApiError) || error.status === 0 || error.status === 429 || error.status >= 500) break;
          await putQueued({ ...item, error: error.message || t(lang, "failedUpload") });
          if (error.status === 401 || error.status === 403) break;
        }
      }
    } catch {
      // IndexedDB unavailable: nothing is queued on this phone.
    } finally {
      flushing.current = false;
      setQueue(await listQueued(workspaceId).catch(() => []));
    }
    return uploaded;
  }, [lang, workspaceId]);

  useEffect(() => {
    if (online) void flush();
  }, [online, flush]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => () => {
    for (const photo of Object.values(photosRef.current)) if (photo) URL.revokeObjectURL(photo.url);
  }, []);

  async function takePhoto(role: PhotoRole, file: File | undefined) {
    if (!file) return;
    setWorking(role);
    setNotice(null);
    const blob = await compressPhoto(file);
    setWorking(null);
    if (!blob) {
      setNotice({ tone: "error", text: tx("photoTooBig") });
      return;
    }
    setPhotos(current => {
      const previous = current[role];
      if (previous) URL.revokeObjectURL(previous.url);
      return { ...current, [role]: { blob, url: URL.createObjectURL(blob) } };
    });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!fields.invoiceNo.trim()) {
      setInvoiceMissing(true);
      document.getElementById("capture-invoice")?.focus();
      return;
    }
    setInvoiceMissing(false);
    setWorking("save");
    const item: QueuedDispatch = {
      clientId: crypto.randomUUID(),
      workspaceId,
      ...fields,
      invoiceNo: fields.invoiceNo.trim(),
      dispatchedAt: new Date().toISOString(),
      photos: Object.fromEntries(Object.entries(photos).map(([role, photo]) => [role, photo?.blob])),
      error: null,
    };
    let queued = true;
    try {
      await putQueued(item);
    } catch {
      queued = false;
    }
    let text: string;
    let tone: "ok" | "error" = "ok";
    if (queued) {
      const uploaded = navigator.onLine ? await flush() : 0;
      text = uploaded > 0 ? tx("dispatchSaved") : tx("savedOffline");
    } else {
      try {
        await callSupplier(workspaceId, "POST", "/api/supplier/dispatches", dispatchForm(item));
        text = tx("dispatchSaved");
      } catch (error) {
        tone = "error";
        text = error instanceof ApiError && error.status > 0 && error.status < 500 && error.message ? error.message : tx("somethingWrong");
      }
    }
    setWorking(null);
    setNotice({ tone, text });
    if (tone === "ok") {
      for (const photo of Object.values(photos)) if (photo) URL.revokeObjectURL(photo.url);
      setPhotos({});
      setFields(EMPTY);
    }
  }

  async function uploadNow() {
    setWorking("upload");
    const uploaded = await flush();
    setWorking(null);
    if (uploaded > 0) setNotice({ tone: "ok", text: `${tx("uploaded")}: ${uploaded}` });
  }

  async function discard(clientId: string) {
    await removeQueued(clientId).catch(() => undefined);
    setQueue(await listQueued(workspaceId).catch(() => []));
  }

  const busy = working !== null;
  return (
    <div className={s.capture} lang={lang}>
      <header className={s.captureTop}>
        <Link href="/protect#capture" className={s.iconButton} aria-label={tx("backToWorkspace")}><ArrowLeft size={22} aria-hidden /></Link>
        <span className={s.captureBrand}><VognaryMark size={24} mono /> <span>{businessName || "Vognary"}</span></span>
        <button type="button" className={s.langToggle} onClick={() => storeLang(lang === "en" ? "hi" : "en")}>
          <Languages size={18} aria-hidden /> {tx("language")}
        </button>
      </header>

      <p className={s.strip}>{tx("syntheticOnly")}</p>
      {online ? null : <p className={s.signal} role="status"><CloudOff size={18} aria-hidden /> {tx("offline")}</p>}

      <form className={s.captureForm} onSubmit={save} noValidate>
        <h1 className={s.title}>{tx("captureTitle")}</h1>
        <p className={s.lead}>{tx("captureBody")}</p>
        {!canWrite ? <p className={s.meta}>{tx("viewerNote")}</p> : null}

        <fieldset disabled={!canWrite || busy} className={s.plainFieldset}>
          <label className={s.field} data-big>
            <span>{tx("invoiceNo")}</span>
            <input id="capture-invoice" value={fields.invoiceNo} autoComplete="off" autoCapitalize="characters" enterKeyHint="next"
              aria-invalid={invoiceMissing || undefined} aria-describedby={invoiceMissing ? "capture-invoice-error" : undefined}
              onChange={event => setFields({ ...fields, invoiceNo: event.target.value })} />
          </label>
          {invoiceMissing ? <p id="capture-invoice-error" className={s.fieldError} role="alert">{tx("invoiceRequired")}</p> : null}

          <div className={s.shots}>
            {PHOTO_ROLES.map(role => {
              const photo = photos[role];
              return (
                <label key={role} className={s.shot} data-ready={photo ? true : undefined} data-busy={working === role || undefined}>
                  <input type="file" accept="image/*" capture="environment" className={s.visuallyHidden}
                    onChange={event => { void takePhoto(role, event.target.files?.[0]); event.target.value = ""; }} />
                  {photo
                    // A local preview of the photo just taken; next/image cannot read blob URLs.
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={photo.url} alt={tx(PHOTO_KEY[role])} />
                    : <span className={s.shotIcon} aria-hidden>{working === role ? <RefreshCw size={32} data-spin /> : <Camera size={32} />}</span>}
                  <span className={s.shotLabel}>{tx(PHOTO_KEY[role])}</span>
                  <span className={s.shotAction}>{photo ? `✓ ${tx("photoTaken")} · ${tx("retake")}` : tx("addPhoto")}</span>
                </label>
              );
            })}
          </div>

          <div className={s.captureFields}>
            {TEXT_FIELDS.map(field => (
              <label key={field.name} className={s.field}>
                <span>{tx(field.key)}</span>
                <input value={fields[field.name]} className={field.mono ? s.mono : undefined} autoComplete="off"
                  inputMode={field.numeric ? "numeric" : undefined} autoCapitalize={field.mono ? "characters" : undefined}
                  onChange={event => setFields({ ...fields, [field.name]: event.target.value })} />
              </label>
            ))}
          </div>

          <div className={s.captureSave}>
            <button type="submit" className={s.primary}>
              {working === "save" ? <RefreshCw size={20} data-spin aria-hidden /> : <CloudUpload size={20} aria-hidden />} {tx("saveDispatch")}
            </button>
          </div>
        </fieldset>
      </form>

      {notice ? <p className={s.notice} data-tone={notice.tone} role={notice.tone === "error" ? "alert" : "status"}>{notice.text}</p> : null}

      {queue.length ? (
        <section className={s.queue} aria-labelledby="queue-title">
          <h2 id="queue-title" className={s.sectionTitle}>{tx("queueTitle")} <span>{queue.length}</span></h2>
          <ul>
            {queue.map(item => (
              <li key={item.clientId} data-failed={item.error ? true : undefined}>
                <span>
                  <b className={s.mono}>{item.invoiceNo}</b>
                  <small>{item.error ? `${tx("failedUpload")}: ${item.error}` : tx("waitingToUpload")}</small>
                </span>
                <button type="button" className={s.iconButton} aria-label={`${tx("removeFile")} ${item.invoiceNo}`} onClick={() => void discard(item.clientId)}>
                  <Trash2 size={18} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className={s.quiet} disabled={!online || busy} onClick={() => void uploadNow()}>
            <CloudUpload size={18} aria-hidden /> {tx("uploadNow")}
          </button>
        </section>
      ) : null}
    </div>
  );
}
