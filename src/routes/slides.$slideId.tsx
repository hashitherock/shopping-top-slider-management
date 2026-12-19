import { createFileRoute, Link } from "@tanstack/react-router";
import { Images } from "lucide-react";

import { SlideEditor } from "@/components/slide-editor";
import { Button } from "@/components/ui/button";
import { useSliderStore } from "@/lib/slider-store";

export const Route = createFileRoute("/slides/$slideId")({
  head: () => ({
    meta: [
      { title: "Edit Slide | SHOLOK Admin" },
      { name: "description", content: "Edit and instantly preview a SHOLOK homepage slider campaign." },
      { property: "og:title", content: "Edit Slide | SHOLOK Admin" },
      { property: "og:description", content: "Refine SHOLOK slider content, artwork, actions, and display settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EditSlidePage,
});

function EditSlidePage() {
  const { slideId } = Route.useParams();
  const { slides, hydrated } = useSliderStore();
  const slide = slides.find((item) => item.id === slideId);

  if (!hydrated) return <div className="h-[70vh] animate-pulse rounded-xl bg-muted" aria-label="Loading slide" />;
  if (!slide) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-center">
        <div><Images className="mx-auto size-10 text-muted-foreground" /><h1 className="mt-4 text-xl font-semibold">Slide not found</h1><p className="mt-2 text-sm text-muted-foreground">It may have been deleted from this browser.</p><Button asChild className="mt-5"><Link to="/">Back to slider management</Link></Button></div>
      </div>
    );
  }
  return <SlideEditor key={slide.id} initialSlide={slide} />;
}
