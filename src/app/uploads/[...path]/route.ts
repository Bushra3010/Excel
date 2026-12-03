import path from "node:path";
import { storage } from "@/lib/supabase";

const TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

/**
 * Serves images uploaded through the admin panel from the private Supabase
 * "uploads" bucket, so image links stay on this site and keep safe headers.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const name = path.basename(parts.join("/"));
  const type = TYPES[path.extname(name).toLowerCase()];
  if (!type || parts.length !== 1 || !/^[a-z0-9][a-z0-9.-]*$/.test(name)) return new Response("Not found", { status: 404 });
  try {
    const file = await storage.get(name);
    if (!file) return new Response("Not found", { status: 404 });
    return new Response(file.body, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        ...(type === "image/svg+xml" ? { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" } : {}),
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
