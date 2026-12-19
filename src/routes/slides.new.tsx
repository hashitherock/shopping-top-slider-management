import { createFileRoute } from "@tanstack/react-router";

import { SlideEditor } from "@/components/slide-editor";

export const Route = createFileRoute("/slides/new")({
  head: () => ({
    meta: [
      { title: "Add New Slide | SHOLOK Admin" },
      { name: "description", content: "Create a responsive SHOLOK homepage slide with images, messaging, CTAs, and scheduling." },
      { property: "og:title", content: "Add New Slide | SHOLOK Admin" },
      { property: "og:description", content: "Build and instantly preview a new SHOLOK storefront campaign." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SlideEditor,
});
