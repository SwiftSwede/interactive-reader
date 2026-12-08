export type BrowsingTab = "inicio" | "lecciones" | "herramientas";

/** Which tab a browsing URL owns. Lesson routes stay out: `/lesson` is not `/lessons`. */
export function browsingTabForPath(pathname: string): BrowsingTab | null {
  if (pathname === "/dashboard" || pathname === "/welcome") return "inicio";
  if (pathname === "/lessons" || pathname.startsWith("/lessons/")) return "lecciones";
  if (
    pathname === "/tools" ||
    pathname.startsWith("/tools/") ||
    pathname === "/sounds" ||
    pathname.startsWith("/sounds/")
  ) {
    return "herramientas";
  }
  return null;
}

/** Tab bar stays up on browsing pages, including ones with no tab selected. */
export function browsingTabBarVisible(pathname: string): boolean {
  return (
    browsingTabForPath(pathname) != null ||
    pathname === "/profile" ||
    pathname.startsWith("/course/")
  );
}
