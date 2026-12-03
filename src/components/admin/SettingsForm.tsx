"use client";

import { useActionState } from "react";
import { saveSettingsAction } from "@/lib/actions/admin";
import type { Settings } from "@/lib/site";
import { Field, Section, inputCls } from "./ui";

export default function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action, pending] = useActionState(saveSettingsAction, undefined);
  // After a refused save, show what was typed rather than the last saved values.
  const typed = state && !state.ok ? state.values : undefined;
  const s: Settings = typed
    ? { ...settings, ...typed, heroWords: (typed.heroWords ?? "").split("\n"), tickerItems: (typed.tickerItems ?? "").split("\n") }
    : settings;
  const input = (name: keyof Settings, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input id={name} name={name} defaultValue={String(s[name] ?? "")} className={inputCls} {...extra} />
  );
  return (
    <form action={action} className="grid gap-6 pb-24">
      <Section title="Brand">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Site name" htmlFor="name">{input("name", { required: true })}</Field>
          <Field label="Tagline" htmlFor="tagline" hint="Used in the browser tab on the home page">{input("tagline")}</Field>
        </div>
        <Field label="Short description" htmlFor="description" hint="Footer text and Google description">
          <textarea id="description" name="description" rows={2} defaultValue={s.description} className={inputCls} />
        </Field>
      </Section>

      <Section title="Contact">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="WhatsApp number" htmlFor="whatsappNumber" hint="With country code, digits only, e.g. 919876543210">{input("whatsappNumber", { inputMode: "tel", required: true })}</Field>
          <Field label="WhatsApp opening message" htmlFor="whatsappMessage">{input("whatsappMessage")}</Field>
          <Field label="Phone (as shown)" htmlFor="phoneDisplay" hint="e.g. +91 98765 43210">{input("phoneDisplay")}</Field>
          <Field label="Phone (for dialling)" htmlFor="phoneTel" hint="e.g. +919876543210">{input("phoneTel", { inputMode: "tel" })}</Field>
          <Field label="Email" htmlFor="email">{input("email", { type: "email" })}</Field>
          <Field label="Opening hours" htmlFor="hours">{input("hours")}</Field>
        </div>
      </Section>

      <Section title="Home page and banner">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Rotating words in the hero" htmlFor="heroWords" hint="One per line. Completes “Find the college that fits your …”">
            <textarea id="heroWords" name="heroWords" rows={6} defaultValue={s.heroWords.join("\n")} className={inputCls} />
          </Field>
          <Field label="Announcement ticker" htmlFor="tickerItems" hint="One message per line. Leave empty to hide the ticker.">
            <textarea id="tickerItems" name="tickerItems" rows={6} defaultValue={s.tickerItems.join("\n")} className={inputCls} />
          </Field>
        </div>
        <Field label="Footer note" htmlFor="footerNote">
          <textarea id="footerNote" name="footerNote" rows={2} defaultValue={s.footerNote} className={inputCls} />
        </Field>
      </Section>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur lg:left-60">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-8">
          <button type="submit" disabled={pending} className="btn-accent !py-2 disabled:opacity-60">{pending ? "Saving…" : "Save settings"}</button>
          {state && <p role="status" className={`text-sm font-medium ${state.ok ? "text-green-700" : "text-red-600"}`}>{state.ok ? state.message : state.error}</p>}
        </div>
      </div>
    </form>
  );
}
