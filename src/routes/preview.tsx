import { createFileRoute } from "@tanstack/react-router";
import { StorefrontPreview } from "@/components/storefront-preview";

export const Route = createFileRoute("/preview")({
  head: () => ({ meta: [
    { title: "Homepage Slider Preview | SHOLOK Admin" },
    { name: "description", content: "Preview live SHOLOK homepage slides with responsive artwork and global playback settings." },
    { property: "og:title", content: "Homepage Slider Preview | SHOLOK Admin" },
    { property: "og:description", content: "See exactly which SHOLOK campaigns are live on the storefront." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: StorefrontPreview,
});
