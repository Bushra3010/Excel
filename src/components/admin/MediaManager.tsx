"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteMediaAction } from "@/lib/actions/admin";
import { uploadImages, uploadMessage } from "./upload";

type Upload = { name: string; url: string; size: number; modified: string };

export default function MediaManager({ uploads }: { uploads: Upload[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState("");
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function upload(files: FileList | null) {
    if (!files?.length) return;
    setMsg(null);
    start(async () => {
      const result = await uploadImages(files);
      setMsg(uploadMessage(result));
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    });
  }

  function remove(name: string) {
    if (!confirm(`Delete ${name}? Pages or colleges still using it will show a broken image.`)) return;
    start(() => deleteMediaAction(name));
  }

  async function copy(url: string) {
    await navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(""), 1500);
  }

  return (
    <>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          upload(e.dataTransfer.files);
        }}
        className={`grid place-items-center rounded-2xl border-2 border-dashed p-10 text-center transition ${drag ? "border-brand-400 bg-brand-50" : "border-navy-200 bg-white"}`}
      >
        <p className="font-semibold text-navy-900">Drag images here</p>
        <p className="mt-1 text-sm text-muted">or</p>
        <button type="button" disabled={pending} onClick={() => fileRef.current?.click()} className="btn-accent mt-3 !py-2 disabled:opacity-60">
          {pending ? "Working…" : "Choose files"}
        </button>
        <input ref={fileRef} type="file" multiple hidden accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" onChange={(e) => upload(e.target.files)} />
        {msg && <p role="status" className={`mt-3 text-sm font-medium ${msg.ok ? "text-green-700" : "text-red-600"}`}>{msg.text}</p>}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {uploads.map((u) => (
          <figure key={u.name} className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="grid aspect-square place-items-center bg-slate-50 p-3">
              <Image src={u.url} alt={u.name} width={200} height={200} unoptimized className="max-h-full w-auto object-contain" />
            </div>
            <figcaption className="space-y-2 border-t border-line p-3">
              <p className="truncate text-xs font-medium text-navy-900" title={u.name}>{u.name}</p>
              <p className="text-[11px] text-muted">{u.size < 1024 ? "<1 KB" : `${Math.round(u.size / 1024)} KB`}</p>
              <div className="flex gap-3 text-xs font-semibold">
                <button type="button" onClick={() => copy(u.url)} className="text-navy-600 hover:underline">{copied === u.url ? "Copied!" : "Copy link"}</button>
                <button type="button" onClick={() => remove(u.name)} className="ml-auto text-red-600 hover:underline">Delete</button>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
      {!uploads.length && <p className="mt-6 text-center text-sm text-muted">Nothing uploaded yet.</p>}
    </>
  );
}
