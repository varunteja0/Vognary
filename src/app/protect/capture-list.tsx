"use client";

import Link from "next/link";
import { Camera, Truck } from "lucide-react";
import { PHOTO_KEY, type Ctx } from "./store";
import { formatWhen, useT } from "./ui";
import s from "./protect.module.css";

export function CaptureView({ ctx }: { ctx: Ctx }) {
  const { tx, lang } = useT();
  const dispatches = ctx.workspace.dispatches;
  return (
    <section className={s.view} aria-labelledby="protect-title">
      <p className={s.eyebrow}><Truck size={14} aria-hidden /> {tx("navCapture")}</p>
      <h1 id="protect-title" tabIndex={-1} className={s.title}>{tx("captureTitle")}</h1>
      <p className={s.lead}>{tx("captureBody")}</p>
      {ctx.canWrite ? (
        <div className={s.actions}>
          <Link href="/protect/capture" className={s.primary}><Camera size={18} aria-hidden /> {tx("captureTitle")}</Link>
        </div>
      ) : null}

      <h2 className={s.sectionTitle}>{tx("recentDispatches")} <span>{dispatches.length}</span></h2>
      {dispatches.length ? (
        <ul className={s.dispatches}>
          {dispatches.map(dispatch => (
            <li key={dispatch.id} className={s.dispatch}>
              <div className={s.dispatchHead}>
                <b className={s.mono}>{dispatch.invoiceNo}</b>
                <span className={s.meta}>{formatWhen(lang, dispatch.dispatchedAt)}</span>
              </div>
              <dl className={s.terms}>
                {dispatch.cartons !== null ? <div><dt>{tx("cartons")}</dt><dd>{dispatch.cartons}</dd></div> : null}
                {dispatch.vehicleNo ? <div><dt>{tx("vehicleNo")}</dt><dd className={s.mono}>{dispatch.vehicleNo}</dd></div> : null}
                {dispatch.transporter ? <div><dt>{tx("transporter")}</dt><dd>{dispatch.transporter}</dd></div> : null}
                {dispatch.place ? <div><dt>{tx("place")}</dt><dd>{dispatch.place}</dd></div> : null}
                {dispatch.sealNo ? <div><dt>{tx("sealNo")}</dt><dd className={s.mono}>{dispatch.sealNo}</dd></div> : null}
              </dl>
              {dispatch.photos.length ? (
                <ul className={s.thumbs} aria-label={tx("photos")}>
                  {dispatch.photos.map(role => (
                    <li key={role}>
                      <a href={`/api/supplier/dispatches/${dispatch.id}/photos/${role}`} target="_blank" rel="noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element -- private, authenticated photo route */}
                        <img src={`/api/supplier/dispatches/${dispatch.id}/photos/${role}`} alt={`${tx(PHOTO_KEY[role])} · ${dispatch.invoiceNo}`} loading="lazy" width={96} height={72} />
                        <span>{tx(PHOTO_KEY[role])}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      ) : <p className={s.calm}>{tx("noDispatches")}</p>}
    </section>
  );
}
