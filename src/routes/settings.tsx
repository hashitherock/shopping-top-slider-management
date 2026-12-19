import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/settings-page";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Global Slider Settings | SHOLOK Admin" },
    { name: "description", content: "Configure SHOLOK homepage autoplay, transitions, navigation, touch behavior, and looping." },
    { property: "og:title", content: "Global Slider Settings | SHOLOK Admin" },
    { property: "og:description", content: "Control playback and navigation for the entire SHOLOK homepage slider." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: SettingsPage,
});
