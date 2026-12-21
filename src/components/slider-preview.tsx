import { useState, type CSSProperties } from "react";
import {
  ArrowRight,
  Gift,
  Heart,
  Image as ImageIcon,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Tablet,
  Tag,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Device, IconName, Slide } from "@/lib/slider";

const icons = {
  "arrow-right": ArrowRight,
  "shopping-bag": ShoppingBag,
  sparkles: Sparkles,
  tag: Tag,
  heart: Heart,
  star: Star,
  zap: Zap,
  gift: Gift,
};

export function SlideIcon({ name, className }: { name: IconName; className?: string }) {
  if (name === "none") return null;
  const Icon = icons[name];
  return <Icon className={cn("size-4", className)} aria-hidden="true" />;
}

interface SlidePreviewProps {
  slide: Slide;
  device?: Device | "responsive";
  className?: string;
  interactive?: boolean;
  animationKey?: string | number;
  priority?: boolean;
}

export function SlidePreview({
  slide,
  device = "responsive",
  className,
  interactive = false,
  animationKey = 0,
  priority = true,
}: SlidePreviewProps) {
  const simulatedMobile = device === "mobile";
  const image = simulatedMobile ? slide.mobileImage || slide.desktopImage : slide.desktopImage;
  const contentStyle = {
    "--slide-duration": `${slide.animationDuration}ms`,
    "--slide-delay": `${slide.animationDelay}ms`,
  } as CSSProperties;
  const dimensionClass =
    device === "mobile"
      ? "aspect-[4/5] min-h-[420px]"
      : device === "tablet"
        ? "aspect-[4/3] min-h-[380px]"
        : device === "desktop"
          ? "aspect-[16/6] min-h-[330px]"
          : "h-[520px] max-h-[72vh] min-h-[420px] sm:h-[480px] lg:h-[540px]";

  const alignClass =
    slide.verticalAlign === "top"
      ? "items-start"
      : slide.verticalAlign === "bottom"
        ? "items-end"
        : "items-center";

  const headingSize =
    device === "mobile"
      ? Math.min(slide.headingFontSize * 0.62, 38)
      : device === "tablet"
        ? Math.min(slide.headingFontSize * 0.82, 46)
        : slide.headingFontSize;

  return (
    <div
      className={cn(
        "slider-canvas relative isolate w-full overflow-hidden bg-muted",
        dimensionClass,
        className,
      )}
      data-testid={`slide-preview-${device}`}
    >
      {image ? (
        device === "responsive" && slide.mobileImage ? (
          <picture className="absolute inset-0 -z-20">
            <source media="(max-width: 640px)" srcSet={slide.mobileImage} />
            <img
              src={slide.desktopImage}
              alt={slide.altText || slide.heading}
              className="size-full"
              style={{ objectFit: slide.imageFit, objectPosition: slide.focalPoint }}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
            />
          </picture>
        ) : (
          <img
            src={image}
            alt={slide.altText || slide.heading}
            className="absolute inset-0 -z-20 size-full"
            style={{ objectFit: slide.imageFit, objectPosition: slide.focalPoint }}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
          />
        )
      ) : (
        <div className="absolute inset-0 -z-20 grid place-items-center bg-preview-empty text-muted-foreground">
          <div className="text-center">
            <ImageIcon className="mx-auto mb-2 size-8" />
            <p className="text-sm">Add a desktop image to complete this slide</p>
          </div>
        </div>
      )}
      {slide.overlayEnabled ? (
        <div
          className="absolute inset-0 -z-10"
          style={{ backgroundColor: slide.overlayColor, opacity: slide.overlayOpacity / 100 }}
        />
      ) : null}

      <div
        className={cn(
          "flex size-full px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12",
          alignClass,
          slide.textAlign === "center" && "justify-center",
          slide.textAlign === "right" && "justify-end",
        )}
      >
        <div
          key={animationKey}
          className={cn("w-full", slide.textAlign === "center" && "flex flex-col items-center")}
          style={{
            ...contentStyle,
            maxWidth: device === "mobile" ? "100%" : `${slide.textMaxWidth}px`,
            textAlign: slide.textAlign,
          }}
        >
          {slide.tagline ? (
            <p
              className={cn(
                "slide-text-animation mb-4 inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] uppercase sm:text-xs",
                `text-animation-${slide.textAnimation}`,
              )}
              style={{
                color: slide.taglineColor,
                backgroundColor:
                  slide.taglineColor.toUpperCase() === "#FFFFFF"
                    ? "var(--brand-red)"
                    : `color-mix(in srgb, ${slide.taglineColor} 12%, transparent)`,
              }}
            >
              {slide.tagline}
            </p>
          ) : null}
          <h2
            className={cn(
              "slide-text-animation text-balance font-bold leading-[1.04] tracking-[-0.035em]",
              `text-animation-${slide.textAnimation}`,
            )}
            style={{ color: slide.headingColor, fontSize: device === "responsive" ? `clamp(${Math.min(slide.headingFontSize * 0.62, 38)}px, 5vw, ${headingSize}px)` : `${headingSize}px` }}
          >
            {slide.heading || "Your headline appears here"}
          </h2>
          {slide.subheading ? (
            <p
              className={cn(
                "slide-text-animation mt-4 max-w-[52ch] leading-relaxed",
                `text-animation-${slide.textAnimation}`,
              )}
              style={{
                color: slide.subheadingColor,
                fontSize: `${device === "mobile" ? Math.min(slide.subheadingFontSize, 16) : slide.subheadingFontSize}px`,
              }}
            >
              {slide.subheading}
            </p>
          ) : null}
          {slide.description ? (
            <p
              className={cn("slide-text-animation mt-2 text-sm leading-relaxed opacity-80", `text-animation-${slide.textAnimation}`)}
              style={{ color: slide.subheadingColor }}
            >
              {slide.description}
            </p>
          ) : null}
          {slide.buttons.some((button) => button.enabled) ? (
            <div
              className={cn(
                "mt-6 flex flex-wrap gap-3",
                slide.textAlign === "center" && "justify-center",
                slide.textAlign === "right" && "justify-end",
                `button-animation-${slide.buttonAnimation}`,
              )}
            >
              {slide.buttons.map((button, index) => {
                if (!button.enabled) return null;
                const outline = button.style === "outline";
                const ctaStyle = {
                  "--cta-bg": outline ? "transparent" : button.backgroundColor,
                  "--cta-text": button.textColor,
                  "--cta-hover-bg": button.hoverBackgroundColor,
                  "--cta-hover-text": button.hoverTextColor,
                  border: outline ? `1.5px solid ${button.backgroundColor}` : "1.5px solid transparent",
                  backgroundColor: "var(--cta-bg)",
                  color: "var(--cta-text)",
                } as CSSProperties;
                const ctaClass = "slider-cta inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-2";
                const content = <>{button.iconPosition === "left" ? <SlideIcon name={button.icon} /> : null}<span>{button.text || "Button label"}</span>{button.iconPosition === "right" ? <SlideIcon name={button.icon} /> : null}</>;
                return interactive ? (
                  <a key={index} href={button.link || "#"} target={button.target === "new" ? "_blank" : undefined} rel={button.target === "new" ? "noreferrer" : undefined} className={ctaClass} style={ctaStyle}>{content}</a>
                ) : (
                  <span key={index} className={ctaClass} style={ctaStyle}>{content}</span>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function LivePreviewPanel({ slide }: { slide: Slide }) {
  const [device, setDevice] = useState<Device>("desktop");
  const [animationKey, setAnimationKey] = useState(0);

  function resetPreview() {
    setDevice("desktop");
    setAnimationKey((key) => key + 1);
  }

  return (
    <section className="overflow-hidden rounded-xl border bg-card shadow-card" aria-label="Live slider preview">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-success" />
            <h2 className="text-sm font-semibold">Live preview</h2>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">Updates instantly as you edit</p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={resetPreview}>
          <RotateCcw /> Reset preview
        </Button>
      </div>
      <div className="flex items-center justify-center gap-1 border-b bg-muted/45 px-3 py-2">
        {([
          ["desktop", Monitor, "Desktop"],
          ["tablet", Tablet, "Tablet"],
          ["mobile", Smartphone, "Mobile"],
        ] as const).map(([value, Icon, label]) => (
          <Button
            key={value}
            type="button"
            variant={device === value ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setDevice(value)}
            aria-pressed={device === value}
          >
            <Icon /> {label}
          </Button>
        ))}
      </div>
      <div className="grid min-h-[440px] place-items-center bg-preview-stage p-3 sm:p-5">
        <div
          className={cn(
            "w-full overflow-hidden rounded-lg bg-card shadow-preview transition-[max-width]",
            device === "tablet" && "max-w-[620px]",
            device === "mobile" && "max-w-[350px]",
          )}
        >
          <SlidePreview slide={slide} device={device} animationKey={animationKey} />
        </div>
      </div>
      <div className="border-t px-4 py-3 text-xs text-muted-foreground">
        {device === "mobile" && !slide.mobileImage
          ? "Mobile fallback active: using the desktop image."
          : `${device.charAt(0).toUpperCase() + device.slice(1)} view · ${slide.buttons.filter((button) => button.enabled).length} CTA buttons visible`}
      </div>
    </section>
  );
}

export function PlaybackButton({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <Button type="button" variant="secondary" size="sm" onClick={onToggle}>
      {playing ? <Pause /> : <Play />}
      {playing ? "Pause autoplay" : "Start autoplay"}
    </Button>
  );
}
