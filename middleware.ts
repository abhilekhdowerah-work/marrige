import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const handleI18n = createMiddleware(routing);

export default function middleware(request: Parameters<typeof handleI18n>[0]) {
  const pathname = request.nextUrl.pathname;
  if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/api" || pathname.startsWith("/api/")) {
    return;
  }
  return handleI18n(request);
}

export const config = { matcher: "/((?!_next|_vercel|.*\\..*).*)" };
