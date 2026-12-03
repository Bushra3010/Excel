"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useMemo, useRef, useState, useTransition } from "react";
import { deletePageAction, savePageAction } from "@/lib/actions/admin";
import { joinBody, parsePage, slugify } from "@/lib/content";
import { ImageLibrary } from "./ImagePicker";
import { Field, PageHead, Section, inputCls } from "./ui";

type Values = { title: string; path: string; description: string; eyebrow: string; heading: string; intro: string; content: string };
type CollegeOpt = { slug: string; name: string; city: string };

export default function PageEditor({
  initial,
  originalSlug,
  builtIn,
  colleges,
  images,
}: {
  initial: Values;
  originalSlug?: string;
  builtIn?: boolean;
  colleges: CollegeOpt[];
  images: string[];
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [pathTouched, setPathTouched] = useState(!!originalSlug);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [picker, setPicker] = useState<null | "image" | "college">(null);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const ta = useRef<HTMLTextAreaElement>(null);
  const isNew = !originalSlug;

  const set = (k: keyof Values, val: string) => setV((cur) => ({ ...cur, [k]: val }));

  const deferred = useDeferredValue(v);
  const preview = useMemo(() => {
    try {
      return parsePage("preview", `---\npath: "${deferred.path}"\n---\n\n${joinBody(deferred)}`);
    } catch {
      return null;
    }
  }, [deferred]);
  const names = useMemo(() => new Map(colleges.map((c) => [c.slug, c])), [colleges]);

  /** Insert text at the cursor (or wrap the selection) in the content box. */
  function insert(before: string, after = "", placeholder = "") {
    const el = ta.current;
    const val = v.content;
    const s = el?.selectionStart ?? val.length;
    const e = el?.selectionEnd ?? val.length;
    const sel = val.slice(s, e) || placeholder;
    const next = val.slice(0, s) + before + sel + after + val.slice(e);
    set("content", next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.selectionStart = s + before.length;
      el.selectionEnd = s + before.length + sel.length;
    });
  }
  const block = (text: string) => insert(`\n\n${text}\n\n`);

  function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    start(async () => {
      const res = await savePageAction(
        { title: v.title, path: v.path, description: v.description, body: joinBody({ ...v, heading: v.heading || v.title }) },
        originalSlug,
      );
      if (!res.ok) return setStatus({ ok: false, text: res.error });
      setStatus({ ok: true, text: res.message ?? "Saved." });
      if (isNew && res.slug) router.replace(`/admin/pages/${res.slug}`);
    });
  }

  function remove() {
    if (!originalSlug || !confirm(`Delete the page “${v.title}”? It will disappear from the website. This can't be undone.`)) return;
    start(() => deletePageAction(originalSlug));
  }

  const tools: { label: string; title: string; run: () => void }[] = [
    { label: "H2", title: "Section heading", run: () => block("## Section heading") },
    { label: "H3", title: "Smaller heading", run: () => block("### Smaller heading") },
    { label: "B", title: "Bold", run: () => insert("**", "**", "bold text") },
    { label: "Link", title: "Link", run: () => insert("[", "](https://)", "link text") },
    { label: "• List", title: "Bullet list", run: () => block("- First point\n- Second point") },
    { label: "1. List", title: "Numbered list", run: () => block("1. First step\n2. Second step") },
    { label: "Table", title: "Table", run: () => block("| Column | Column |\n| --- | --- |\n| Value | Value |") },
    { label: "FAQ", title: "Question and answer (shown as an accordion)", run: () => block("**Q: Your question?**\n\nThe answer.") },
    { label: "Image", title: "Insert image", run: () => setPicker("image") },
    { label: "Enquiry form", title: "Insert the shortlist form", run: () => block("[[form]]") },
    { label: "College cards", title: "Insert college cards", run: () => setPicker("college") },
  ];

  return (
    <form onSubmit={save} className="pb-24">
      <PageHead title={isNew ? "New page" : v.title || "Edit page"} sub={isNew ? "Write it, preview it, publish it." : v.path}>
        <Link href="/admin/pages" className="btn-ghost !py-2">← All pages</Link>
        {!isNew && <a href={v.path} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-2">View page ↗</a>}
      </PageHead>

      {builtIn && (
        <p className="mb-4 rounded-xl border border-brand-100 bg-brand-50 p-3 text-sm text-brand-800">
          This page has a built-in layout: only the title, small heading, main heading and intro are shown. The college list below them is automatic.
        </p>
      )}

      <div className="grid gap-6">
        <Section title="Page details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title *" htmlFor="title" hint="Shown in the browser tab and Google results">
              <input
                id="title"
                required
                className={inputCls}
                value={v.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setV((cur) => ({ ...cur, title, path: pathTouched ? cur.path : "/" + slugify(title) }));
                }}
              />
            </Field>
            <Field label="Address" htmlFor="path" hint="e.g. /scholarships or /admissions/scholarships">
              <input
                id="path"
                className={`${inputCls} font-mono`}
                value={v.path}
                readOnly={builtIn}
                onChange={(e) => {
                  setPathTouched(true);
                  set("path", e.target.value);
                }}
              />
            </Field>
          </div>
          <Field label="Description" htmlFor="description" hint="One or two sentences for Google results">
            <textarea id="description" rows={2} className={inputCls} value={v.description} onChange={(e) => set("description", e.target.value)} />
          </Field>
        </Section>

        <Section title="Top of the page">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Small label" htmlFor="eyebrow" hint="Short line above the heading, e.g. Free 2027 shortlist">
              <input id="eyebrow" className={inputCls} value={v.eyebrow} onChange={(e) => set("eyebrow", e.target.value)} />
            </Field>
            <Field label="Main heading" htmlFor="heading" hint="Blank = same as title">
              <input id="heading" className={inputCls} value={v.heading} onChange={(e) => set("heading", e.target.value)} />
            </Field>
          </div>
          <Field label="Intro" htmlFor="intro" hint="Up to two short paragraphs. Leave a blank line between them.">
            <textarea id="intro" rows={3} className={inputCls} value={v.intro} onChange={(e) => set("intro", e.target.value)} />
          </Field>
        </Section>

        {!builtIn && (
          <section className="rounded-2xl border border-line bg-white">
            <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
              <div className="mr-2 flex rounded-lg bg-slate-100 p-0.5 text-sm font-semibold lg:hidden">
                {(["write", "preview"] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-md px-3 py-1 capitalize ${tab === t ? "bg-white shadow-sm" : "text-muted"}`}>{t}</button>
                ))}
              </div>
              {tools.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  title={t.title}
                  onClick={t.run}
                  className="rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-semibold text-navy-800 hover:border-navy-300 hover:bg-navy-50"
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="grid lg:grid-cols-2">
              <div className={`${tab === "write" ? "" : "hidden"} border-line lg:block lg:border-r`}>
                <textarea
                  ref={ta}
                  aria-label="Page content"
                  value={v.content}
                  onChange={(e) => set("content", e.target.value)}
                  className="block h-[34rem] w-full resize-y rounded-bl-2xl p-4 font-mono text-[13px] leading-6 outline-none"
                  spellCheck
                />
              </div>
              <div className={`${tab === "preview" ? "" : "hidden"} h-[34rem] overflow-y-auto p-5 lg:block`}>
                <p className="mb-3 text-xs font-bold tracking-widest text-muted uppercase">Preview</p>
                {preview?.blocks.map((b, i) =>
                  b.type === "html" ? (
                    <div key={i} className="prose-ea" dangerouslySetInnerHTML={{ __html: b.html }} />
                  ) : b.type === "form" ? (
                    <div key={i} className="my-5 rounded-xl border-2 border-dashed border-brand-300 bg-brand-50 p-4 text-center text-sm font-semibold text-brand-700">
                      Shortlist enquiry form
                    </div>
                  ) : (
                    <div key={i} className="my-5 grid gap-2 sm:grid-cols-2">
                      {b.slugs.map((s) => (
                        <div key={s} className={`rounded-xl border p-3 text-sm ${names.has(s) ? "border-line bg-slate-50" : "border-red-200 bg-red-50 text-red-700"}`}>
                          <p className="font-semibold">{names.get(s)?.name ?? `Unknown college: ${s}`}</p>
                          {names.get(s) && <p className="text-xs text-muted">{names.get(s)!.city}</p>}
                        </div>
                      ))}
                    </div>
                  ),
                )}
              </div>
            </div>
            <details className="border-t border-line p-4 text-sm text-slate-600">
              <summary className="cursor-pointer font-semibold text-navy-800">Formatting help</summary>
              <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                <li><code>## Heading</code> section heading</li>
                <li><code>**bold**</code> bold text</li>
                <li><code>[text](https://…)</code> link</li>
                <li><code>- item</code> bullet list</li>
                <li><code>![description](/uploads/photo.jpg)</code> image</li>
                <li><code>**Q: Question?**</code> then the answer below, for an FAQ</li>
                <li><code>[[form]]</code> on its own line: the enquiry form</li>
                <li><code>[[college:slug]]</code> on its own line: a college card</li>
              </ul>
            </details>
          </section>
        )}
      </div>

      {picker === "image" && (
        <ImageLibrary
          images={images}
          onClose={() => setPicker(null)}
          onPick={(url) => {
            setPicker(null);
            block(`![Describe the image](${url})`);
          }}
        />
      )}
      {picker === "college" && (
        <CollegePicker
          colleges={colleges}
          onClose={() => setPicker(null)}
          onPick={(slugs) => {
            setPicker(null);
            if (slugs.length) block(slugs.map((s) => `[[college:${s}]]`).join("\n"));
          }}
        />
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur lg:left-60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
          <button type="submit" disabled={pending} className="btn-accent !py-2 disabled:opacity-60">
            {pending ? "Publishing…" : isNew ? "Publish page" : "Save changes"}
          </button>
          {status && <p role="status" className={`text-sm font-medium ${status.ok ? "text-green-700" : "text-red-600"}`}>{status.text}</p>}
          {!isNew && !builtIn && (
            <button type="button" onClick={remove} disabled={pending} className="ml-auto text-sm font-semibold text-red-600 hover:underline">
              Delete page
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

function CollegePicker({ colleges, onPick, onClose }: { colleges: CollegeOpt[]; onPick: (slugs: string[]) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const shown = colleges.filter((c) => `${c.name} ${c.city}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-navy-950/50 p-4" role="dialog" aria-modal aria-label="Choose colleges" onClick={onClose}>
      <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-line p-4">
          <h2 className="font-bold text-navy-900">Choose colleges</h2>
          <input className={`${inputCls} ml-auto max-w-[14rem]`} placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
        </div>
        <ul className="divide-y divide-line overflow-y-auto">
          {shown.map((c) => (
            <li key={c.slug}>
              <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm hover:bg-slate-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-brand-500"
                  checked={sel.includes(c.slug)}
                  onChange={(e) => setSel((s) => (e.target.checked ? [...s, c.slug] : s.filter((x) => x !== c.slug)))}
                />
                <span className="font-medium text-navy-900">{c.name}</span>
                <span className="ml-auto text-xs text-muted">{c.city}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-end gap-2 border-t border-line p-3">
          <button type="button" className="btn-ghost !py-2" onClick={onClose}>Cancel</button>
          <button type="button" className="btn-accent !py-2" onClick={() => onPick(sel)}>Insert {sel.length || ""} card{sel.length === 1 ? "" : "s"}</button>
        </div>
      </div>
    </div>
  );
}
