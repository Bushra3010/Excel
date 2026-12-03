// Client helper: uploads images one by one to /admin/upload.
export async function uploadImages(files: FileList | File[]) {
  const urls: string[] = [];
  const errors: string[] = [];
  for (const file of Array.from(files).slice(0, 20)) {
    if (file.size > 5 * 1024 * 1024) {
      errors.push(`${file.name}: larger than 5 MB.`);
      continue;
    }
    const body = new FormData();
    body.append("file", file);
    try {
      const res = await fetch("/admin/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({ error: "Your session has ended. Please sign in again." }));
      if (res.ok && data.url) urls.push(data.url);
      else errors.push(`${file.name}: ${data.error ?? "upload failed."}`);
    } catch {
      errors.push(`${file.name}: network error, please try again.`);
    }
  }
  return { urls, errors };
}

export function uploadMessage({ urls, errors }: { urls: string[]; errors: string[] }) {
  const ok = urls.length ? `${urls.length} image${urls.length > 1 ? "s" : ""} uploaded.` : "";
  return { ok: errors.length === 0, text: [ok, ...errors].filter(Boolean).join(" ") };
}
