import { NextResponse, type NextRequest } from "next/server";

// Quick gate: no admin cookie → straight to the login page.
// The real signature check runs in every admin page and server action (src/lib/auth.ts).
export function proxy(request: NextRequest) {
  if (!request.cookies.has("ea_admin")) {
    const url = new URL("/admin/login", request.url);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/((?!login).*)"],
};
