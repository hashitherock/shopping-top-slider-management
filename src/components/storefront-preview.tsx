import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, ImageOff, Settings2, ShoppingBag } from "lucide-react";

import { PlaybackButton, SlidePreview } from "@/components/slider-preview";
import { Button } from "@/components/ui/button";
import { getVisibleSlides } from "@/lib/slider";
import { useSliderStore } from "@/lib/slider-store";

export function StorefrontPreview() {
  const { slides, settings } = useSliderStore();
  const visible = useMemo(() => getVisibleSlides(slides), [slides]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const current = visible[activeIndex] ?? visible[0];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(media.matches);
      setPlaying(settings.autoplay && !media.matches);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [settings.autoplay]);

  useEffect(() => {
    if (activeIndex >= visible.length) setActiveIndex(0);
  }, [activeIndex, visible.length]);

  useEffect(() => {
    if (!playing || !settings.enabled || hoverPaused || visible.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => {
        if (index >= visible.length - 1) return settings.infiniteLoop ? 0 : index;
        return index + 1;
      });
    }, settings.autoplayInterval * 1000);
    return () => window.clearInterval(timer);
  }, [playing, settings.enabled, settings.autoplayInterval, settings.infiniteLoop, hoverPaused, visible.length]);

  function previous() {
    setActiveIndex((index) => index === 0 ? (settings.infiniteLoop ? Math.max(visible.length - 1, 0) : 0) : index - 1);
  }

  function next() {
    setActiveIndex((index) => index >= visible.length - 1 ? (settings.infiniteLoop ? 0 : index) : index + 1);
  }

  return (
    <div className="mx-auto max-w-[1540px]">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-primary">Storefront</p><h1 className="text-2xl font-bold tracking-tight">Homepage Slider Preview</h1><p className="mt-1 text-sm text-muted-foreground">Only live, in-date slides appear here, using your saved playback settings.</p></div>
        <div className="flex flex-wrap gap-2"><PlaybackButton playing={playing} onToggle={() => setPlaying((value) => !value)} /><Button asChild variant="outline"><Link to="/settings"><Settings2 /> Slider settings</Link></Button></div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-preview">
        <div className="bg-primary px-5 py-2 text-center text-xs text-primary-foreground">Welcome to Sholok Shopping! Discover products you’ll love.</div>
        <div className="flex items-center justify-between border-b px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2"><div className="grid size-8 place-items-center rounded-lg bg-primary text-sm font-black text-primary-foreground">S</div><span className="text-xl font-black tracking-tight text-primary">SHOLOK</span></div>
          <span className="rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">Homepage preview</span>
        </div>
        <div className="grid lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="hidden border-r p-5 lg:block">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-primary">Shop by category</p>
            <ul className="space-y-1 text-sm text-muted-foreground">{["Women’s Clothing", "Men’s Clothing", "Beauty & Makeup", "Home & Kitchen", "Baby Care", "Stationery & Office"].map((category) => <li key={category} className="rounded-md px-2 py-2.5">{category}</li>)}</ul>
          </aside>
          <main className="min-w-0 p-3 sm:p-5">
            {!settings.enabled ? (
              <div className="grid min-h-[440px] place-items-center rounded-lg bg-muted/50 p-6 text-center"><div><ImageOff className="mx-auto size-9 text-muted-foreground" /><h2 className="mt-4 text-lg font-semibold">Homepage slider is disabled</h2><p className="mt-2 text-sm text-muted-foreground">Enable it in Global Slider Settings to bring campaigns back.</p><Button asChild className="mt-5"><Link to="/settings">Open settings</Link></Button></div></div>
            ) : !current ? (
              <div className="grid min-h-[440px] place-items-center rounded-lg bg-muted/50 p-6 text-center"><div><ImageOff className="mx-auto size-9 text-muted-foreground" /><h2 className="mt-4 text-lg font-semibold">No live slides to display</h2><p className="mt-2 max-w-sm text-sm text-muted-foreground">Activate a slide and check that today falls inside its optional display period.</p><Button asChild className="mt-5"><Link to="/">Manage slides</Link></Button></div></div>
            ) : (
              <div
                className="relative overflow-hidden rounded-lg"
                onMouseEnter={() => settings.pauseOnHover && setHoverPaused(true)}
                onMouseLeave={() => setHoverPaused(false)}
                onTouchStart={() => { if (settings.pauseOnTouch) setPlaying(false); }}
                style={{ "--transition-speed": `${settings.transitionSpeed}ms` } as CSSProperties}
              >
                <div key={current.id} className={`slider-transition-${current.transition}`}><SlidePreview slide={current} interactive animationKey={current.id} /></div>
                {settings.showArrows && visible.length > 1 ? (
                  <><Button type="button" variant="secondary" size="icon" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-card/90 shadow-lg" onClick={previous} disabled={!settings.infiniteLoop && activeIndex === 0} aria-label="Previous slide"><ChevronLeft /></Button><Button type="button" variant="secondary" size="icon" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-card/90 shadow-lg" onClick={next} disabled={!settings.infiniteLoop && activeIndex === visible.length - 1} aria-label="Next slide"><ChevronRight /></Button></>
                ) : null}
                {settings.showDots && visible.length > 1 ? <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2 rounded-full bg-card/75 px-3 py-2 backdrop-blur-sm">{visible.map((slide, index) => <button key={slide.id} type="button" onClick={() => setActiveIndex(index)} className={index === activeIndex ? "h-2 w-6 rounded-full bg-primary transition-all" : "h-2 w-2 rounded-full bg-muted-foreground/40 transition-all"} aria-label={`Go to slide ${index + 1}: ${slide.name}`} aria-current={index === activeIndex ? "true" : undefined} />)}</div> : null}
              </div>
            )}
          </main>
        </div>
      </div>

      <section id="collections" className="mt-5 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 shadow-card"><p className="text-xs font-medium text-muted-foreground">Live slides</p><p className="mt-2 text-2xl font-bold">{visible.length}</p><p className="mt-1 text-xs text-muted-foreground">Active and inside their display period</p></div>
        <div id="new-season" className="rounded-xl border bg-card p-4 shadow-card"><p className="text-xs font-medium text-muted-foreground">Current campaign</p><p className="mt-2 truncate text-sm font-semibold">{current?.name ?? "None"}</p><p className="mt-1 text-xs text-muted-foreground">Slide {visible.length ? activeIndex + 1 : 0} of {visible.length}</p></div>
        <div className="rounded-xl border bg-card p-4 shadow-card"><p className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><ShoppingBag className="size-3.5" />Playback</p><p className="mt-2 text-sm font-semibold">{!settings.autoplay ? "Manual" : reducedMotion ? "Reduced motion" : playing ? hoverPaused ? "Paused on hover" : "Autoplaying" : "Paused"}</p><p className="mt-1 text-xs text-muted-foreground">{settings.autoplayInterval}s interval · {settings.transitionSpeed}ms transition</p></div>
      </section>
    </div>
  );
}
