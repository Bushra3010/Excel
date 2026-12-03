"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { uploadImages, uploadMessage } from "./upload";
import { inputCls } from "./ui";

/** Pick an image from the library or upload a new one. Calls onPick with its URL. */
export function ImageLibrary({ images, onPick, onClose }: { images: string[]; onPick: (url: string) => void; onClose: () => void }) {
  const [list, setList] = useState(images);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  function upload(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    start(async () => {
      const result = await uploadImages(files);
      if (result.errors.length) setError(uploadMessage(result).text);
      if (result.urls.length === 1 && !result.errors.length) onPick(result.urls[0]);
      else setList((l) => [...result.urls, ...l]);
    });
  }

  const shown = list.filter((u) => u.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-navy-950/50 p-4" role="dialog" aria-modal aria-label="Choose an image" onClick={onClose}>
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <h2 className="font-bold text-navy-900">Choose an image</h2>
          <input className={`${inputCls} ml-auto max-w-[12rem]`} placeholder="Filter…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button type="button" className="btn-accent !py-2" disabled={pending} onClick={() => fileRef.current?.click()}>
            {pending ? "Uploading…" : "Upload new"}
          </button>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" multiple hidden onChange={(e) => upload(e.target.files)} />
          <button type="button" className="rounded-lg px-2 py-1 text-muted hover:bg-slate-100" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {error && <p className="px-4 pt-3 text-sm text-red-600">{error}</p>}
        <div className="grid grid-cols-3 gap-3 overflow-y-auto p-4 sm:grid-cols-5">
          {shown.map((u) => (
            <button
              type="button"
              key={u}
              onClick={() => onPick(u)}
              className="group overflow-hidden rounded-xl border border-line bg-slate-50 text-left hover:border-navy-400"
              title={u}
            >
              <span className="grid aspect-square place-items-center p-2">
                <Image src={u} alt="" width={160} height={160} unoptimized className="max-h-full w-auto object-contain" />
              </span>
              <span className="block truncate border-t border-line bg-white px-2 py-1 text-[11px] text-muted">{u.split("/").pop()}</span>
            </button>
          ))}
          {!shown.length && <p className="col-span-full py-8 text-center text-sm text-muted">No images yet. Upload one.</p>}
        </div>
      </div>
    </div>
  );
}

export default function ImagePicker({ value, onChange, images }: { value: string; onChange: (v: string) => void; images: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-slate-50">
        {value ? <Image src={value} alt="" width={64} height={64} unoptimized className="h-12 w-12 object-contain" /> : <span className="text-xs text-muted">None</span>}
      </span>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-ghost !py-2" onClick={() => setOpen(true)}>{value ? "Change" : "Choose image"}</button>
        {value && <button type="button" className="text-sm text-red-600 hover:underline" onClick={() => onChange("")}>Remove</button>}
      </div>
      {open && <ImageLibrary images={images} onPick={(u) => { onChange(u); setOpen(false); }} onClose={() => setOpen(false)} />}
    </div>
  );
}
