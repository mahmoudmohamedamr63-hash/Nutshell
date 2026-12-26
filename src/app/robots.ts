import type { MetadataRoute } from "next";
import { PRIVATE_ROUTES } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The signed-in app, and the password reset page, whose address carries a one-time token.
      disallow: [...PRIVATE_ROUTES, "/reset-password"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
