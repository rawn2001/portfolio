import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Runs before every matched request:
//  • "/"        → redirect to the remembered language (cookie), French by default
//  • "/admin/*" → refresh the Supabase session cookies and redirect anonymous visitors to the login page
//                 (the admin layout and every server action check again: the proxy is not the only guard)
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    const saved = request.cookies.get("lang")?.value;
    const lang = saved === "en" ? "en" : "fr";
    return NextResponse.redirect(new URL(`/${lang}`, request.url));
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isLogin = pathname === "/admin/login";
  let response = NextResponse.next({ request });

  if (!url || !key) {
    // Not configured: only the login page (which explains what to do) is reachable.
    return isLogin ? response : NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isLogin) return NextResponse.redirect(new URL("/admin/login", request.url));
  // (a logged-in user on /admin/login is handled by the page itself: admin → dashboard, non-admin → "not authorised")
  return response;
}

export const config = { matcher: ["/", "/admin/:path*"] };
