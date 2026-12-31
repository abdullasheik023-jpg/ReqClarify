import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Shared briefs and the workspace are per-user pages, not public content.
      disallow: ["/api/", "/b/", "/brief", "/workspace"],
    },
  };
}
