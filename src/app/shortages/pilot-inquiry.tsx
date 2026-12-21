"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Copy, Mail } from "lucide-react";
import { currentPrivacyNoticeVersion } from "@/lib/privacy-notice";
import s from "./supplier.module.css";

const address = "support@vognary.com";
const topics = ["Shortage deductions", "Missing delivery evidence", "Partial or repeated reversals"];

export function PilotInquiry({ price, contactEnabled }: { price: string; contactEnabled: boolean }) {
  const [topic, setTopic] = useState(topics[0]);
  const [status, setStatus] = useState<"idle" | "sending" | "saved" | "failed">("idle");
  const [copyStatus, setCopyStatus] = useState("");
  const subject = `Supplier pilot inquiry: ${topic}`;
  const message = `I’d like to discuss ${topic.toLowerCase()} for Amazon Vendor Central and the proposed ${price} one-month pilot. Please send the scope and eligibility requirements.`;
  const mailto = `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  async function requestContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    setStatus("sending");
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email, segment: "supplier-shortage-pilot", message, canContact: true,
          consentPurpose: "product-research-contact", consentNoticeVersion: currentPrivacyNoticeVersion,
        }),
      });
      const result = await response.json();
      setStatus(response.ok && result?.persisted === true && result.status === "accepted" ? "saved" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  async function copyInquiry() {
    try {
      await navigator.clipboard.writeText(`${address}\n${subject}\n\n${message}`);
      setCopyStatus("Inquiry copied. Paste it into your email app to send.");
    } catch {
      setCopyStatus(`Copy unavailable. Email ${address} about ${topic.toLowerCase()}.`);
    }
  }

  return <div className={s.inquiry}>
    <p className={s.label}>Proposed price</p>
    <h3>{price}</h3>
    <p>One month · One payment · No automatic renewal</p>
    {status === "saved" ? <strong role="status">Contact request saved. No payment or enrollment has taken place.</strong> :
      <form onSubmit={requestContact}>
        <label>What slows your team down?
          <select disabled={status === "sending"} value={topic} onChange={event => { setTopic(event.target.value); setCopyStatus(""); }}>
            {topics.map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        {contactEnabled && <>
          <label>Work email<input disabled={status === "sending"} type="email" name="email" required maxLength={254} autoComplete="email" /></label>
          <label className={s.consent}><input type="checkbox" required disabled={status === "sending"} />
            <span>I agree to Vognary storing my email and topic to contact me about this pilot. <a href="/privacy">Privacy notice</a></span>
          </label>
          <button className={s.primary} disabled={status === "sending"}>{status === "sending" ? "Requesting…" : "Request a conversation"} <ArrowRight size={17} /></button>
          {status === "failed" && <p role="alert">We couldn’t confirm your request. Try email instead.</p>}
        </>}
        {(!contactEnabled || status === "failed") && <>
          <a className={s.primary} href={mailto}><Mail size={18} /> Open email inquiry</a>
          <div className={s.between}>
            <span>{address}</span>
            <button type="button" onClick={copyInquiry}><Copy size={15} /> Copy inquiry</button>
          </div>
          {copyStatus && <p role="status">{copyStatus}</p>}
        </>}
      </form>}
    <p className={s.note}>Inquiry only. Scope, taxes and availability must be confirmed before purchase. Don’t send invoices, credentials or customer records.</p>
  </div>;
}
