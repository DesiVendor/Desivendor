import { NextResponse, type NextRequest } from "next/server";

const locales = ["en", "fr"];
const defaultLocale = "en";

/** Choose English or French from the browser's language preferences. */
function preferredLocale(request: NextRequest): string {
  const saved = request.cookies.get("NEXT_LOCALE")?.value;
  if (saved && locales.includes(saved)) return saved;

  const header = request.headers.get("accept-language") ?? "";
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { lang: tag.toLowerCase().slice(0, 2), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return ranked.find((r) => locales.includes(r.lang))?.lang ?? defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));

  if (hasLocale) {
    // Remember the language the visitor is reading in.
    const current = pathname.split("/")[1];
    const response = NextResponse.next();
    if (request.cookies.get("NEXT_LOCALE")?.value !== current) {
      response.cookies.set("NEXT_LOCALE", current, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    }
    return response;
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${preferredLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension (images, icons, robots.txt…)
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
