import type { MetadataRoute } from "next";
import { ROUTES } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";

/** The public pages. Everything behind the sign-in is left out on purpose (see PRIVATE_ROUTES). */
const PUBLIC_ROUTES = [ROUTES.home, ROUTES.about, ROUTES.signIn, ROUTES.signUp, ROUTES.privacy, ROUTES.terms];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.map((path) => ({ url: path === ROUTES.home ? SITE_URL : `${SITE_URL}${path}` }));
}
