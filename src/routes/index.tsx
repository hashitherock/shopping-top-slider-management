import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { ManagementPage } from "@/components/management-page";

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    q: z.string().optional(),
    status: z.string().optional(),
    page: z.number().default(1).catch(1),
  }),
  head: () => ({
    meta: [
      { title: "Top Slider Management | SHOLOK Admin" },
      { name: "description", content: "Create, organize, preview, and publish SHOLOK homepage slider campaigns." },
      { property: "og:title", content: "Top Slider Management | SHOLOK Admin" },
      { property: "og:description", content: "Manage every SHOLOK homepage slider from one polished local admin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ManagementPage,
});
