import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import AdminNav, { AdminNavLinks } from "@/components/admin/AdminNav";
import { Loading } from "@/components/admin/ui";
import { logout } from "@/lib/actions/auth";

// Admin screens read the session and live files on every visit; they never need an instant static shell.
export const instant = false;

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[15rem_1fr]">
      <aside className="bg-navy-950 p-4 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="mb-4 flex items-center justify-between gap-3 lg:mb-8 lg:block">
          <Link href="/admin" className="inline-flex rounded-xl bg-white px-3 py-1.5">
            <Image src="/brand/excel-admission-logo-wide.png" alt="Excel Admission" width={456} height={236} className="h-9 w-auto" />
          </Link>
          <p className="text-xs font-bold tracking-widest text-brand-300 uppercase lg:mt-3 lg:px-1">Admin panel</p>
        </div>
        <Suspense fallback={<AdminNavLinks />}>
          <AdminNav />
        </Suspense>
        <div className="mt-4 flex gap-2 border-t border-white/10 pt-4 lg:mt-auto lg:flex-col">
          <a href="/" target="_blank" rel="noopener noreferrer" className="rounded-lg px-3 py-2 text-sm text-navy-100 hover:bg-white/5 hover:text-white">
            View website ↗
          </a>
          <form action={logout}>
            <button type="submit" className="w-full rounded-lg px-3 py-2 text-left text-sm text-navy-100 hover:bg-white/5 hover:text-white">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-8">
        <div className="mx-auto max-w-6xl">
          <Suspense fallback={<Loading />}>{children}</Suspense>
        </div>
      </main>
    </div>
  );
}
