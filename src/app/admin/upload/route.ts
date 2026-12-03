import { cookies } from "next/headers";
import { SESSION_COOKIE, verifyToken } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, saveUpload } from "@/lib/store";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * Admin image upload, one file per request. A route handler rather than a
 * Server Action so photos up to 5 MB fit without raising the 1 MB limit
 * that protects every public form.
 */
export async function POST(req: Request) {
  if (!verifyToken((await cookies()).get(SESSION_COOKIE)?.value)) return json({ error: "Your session has ended. Please sign in again." }, 401);

  // Same-origin only (CSRF): the browser always sends Origin on a fetch POST.
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || new URL(origin).host !== host) return json({ error: "Upload refused." }, 403);

  const size = Number(req.headers.get("content-length") ?? 0);
  if (!size || size > MAX_UPLOAD_BYTES + 64 * 1024) return json({ error: "Images must be 5 MB or smaller." }, 413);

  try {
    const file = (await req.formData()).get("file");
    if (!(file instanceof File) || !file.size) return json({ error: "Choose an image to upload." }, 400);
    return json({ url: await saveUpload(file) });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Upload failed." }, 400);
  }
}
