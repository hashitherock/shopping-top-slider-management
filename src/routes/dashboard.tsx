import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard-page";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Dashboard | SHOLOK Admin" },
    { name: "description", content: "See SHOLOK homepage slider status, recent updates, and scheduled campaigns." },
    { property: "og:title", content: "Dashboard | SHOLOK Admin" },
    { property: "og:description", content: "A clear overview of SHOLOK homepage campaigns and slider playback." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DashboardPage,
});
