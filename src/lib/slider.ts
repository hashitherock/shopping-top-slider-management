import fashionAsset from "@/assets/sholok-fashion.jpg.asset.json";
import homeAsset from "@/assets/sholok-home.jpg.asset.json";
import babyAsset from "@/assets/sholok-baby.jpg.asset.json";

export type SlideStatus = "active" | "inactive" | "draft";
export type Device = "desktop" | "tablet" | "mobile";
export type IconName =
  | "none"
  | "arrow-right"
  | "shopping-bag"
  | "sparkles"
  | "tag"
  | "heart"
  | "star"
  | "zap"
  | "gift";

export interface CTASettings {
  enabled: boolean;
  text: string;
  link: string;
  icon: IconName;
  iconPosition: "left" | "right";
  style: "primary" | "secondary" | "outline";
  backgroundColor: string;
  textColor: string;
  hoverBackgroundColor: string;
  hoverTextColor: string;
  target: "same" | "new";
}

export interface Slide {
  id: string;
  name: string;
  tagline: string;
  heading: string;
  subheading: string;
  description: string;
  desktopImage: string;
  mobileImage: string;
  altText: string;
  focalPoint: string;
  imageFit: "cover" | "contain";
  overlayEnabled: boolean;
  overlayColor: string;
  overlayOpacity: number;
  textAlign: "left" | "center" | "right";
  verticalAlign: "top" | "center" | "bottom";
  headingColor: string;
  taglineColor: string;
  subheadingColor: string;
  headingFontSize: number;
  subheadingFontSize: number;
  textMaxWidth: number;
  buttons: [CTASettings, CTASettings];
  status: SlideStatus;
  position: number;
  startDate: string;
  endDate: string;
  transition: "fade" | "slide";
  textAnimation: "fade-in" | "slide-up" | "slide-left" | "none";
  buttonAnimation: "fade-in" | "slide-up" | "none";
  animationDuration: number;
  animationDelay: number;
  createdAt: string;
  updatedAt: string;
}

export interface GlobalSettings {
  enabled: boolean;
  autoplay: boolean;
  autoplayInterval: number;
  transitionSpeed: number;
  showArrows: boolean;
  showDots: boolean;
  pauseOnHover: boolean;
  pauseOnTouch: boolean;
  infiniteLoop: boolean;
}

export const defaultSettings: GlobalSettings = {
  enabled: true,
  autoplay: true,
  autoplayInterval: 5,
  transitionSpeed: 600,
  showArrows: true,
  showDots: true,
  pauseOnHover: true,
  pauseOnTouch: true,
  infiniteLoop: true,
};

export function createButton(kind: "primary" | "secondary"): CTASettings {
  const primary = kind === "primary";
  return {
    enabled: true,
    text: primary ? "Shop Now" : "Explore More",
    link: primary ? "#new-season" : "#collections",
    icon: primary ? "arrow-right" : "none",
    iconPosition: "right",
    style: primary ? "primary" : "outline",
    backgroundColor: primary ? "#5D0096" : "#D31710",
    textColor: primary ? "#FFFFFF" : "#5D0096",
    hoverBackgroundColor: primary ? "#45006F" : "#A80F0A",
    hoverTextColor: "#FFFFFF",
    target: "same",
  };
}

export function createBlankSlide(position = 1): Slide {
  const now = new Date().toISOString();
  return {
    id: "",
    name: "",
    tagline: "",
    heading: "",
    subheading: "",
    description: "",
    desktopImage: "",
    mobileImage: "",
    altText: "",
    focalPoint: "center",
    imageFit: "cover",
    overlayEnabled: true,
    overlayColor: "#FFFFFF",
    overlayOpacity: 18,
    textAlign: "left",
    verticalAlign: "center",
    headingColor: "#3B0764",
    taglineColor: "#D31710",
    subheadingColor: "#4B5563",
    headingFontSize: 52,
    subheadingFontSize: 18,
    textMaxWidth: 560,
    buttons: [createButton("primary"), createButton("secondary")],
    status: "draft",
    position,
    startDate: "",
    endDate: "",
    transition: "fade",
    textAnimation: "slide-up",
    buttonAnimation: "fade-in",
    animationDuration: 600,
    animationDelay: 100,
    createdAt: now,
    updatedAt: now,
  };
}

function makeSlide(id: string, values: Partial<Slide> & Pick<Slide, "name" | "heading">): Slide {
  return {
    ...createBlankSlide(1),
    ...values,
    id,
    buttons: values.buttons ?? [createButton("primary"), createButton("secondary")],
    createdAt: values.createdAt ?? "2026-12-15T09:00:00.000Z",
    updatedAt: values.updatedAt ?? "2026-12-18T09:00:00.000Z",
  };
}

const primaryRed = { ...createButton("primary"), backgroundColor: "#D31710", hoverBackgroundColor: "#A80F0A" };
const purpleOutline = createButton("secondary");

export const defaultSlides: Slide[] = [
  makeSlide("slide-new-season", {
    name: "New Season Edit",
    tagline: "NEW SEASON EDIT",
    heading: "Discover Your Everyday Style",
    subheading: "Fresh silhouettes and easy favourites for every day of the week.",
    desktopImage: fashionAsset.url,
    altText: "Woman in a lilac outfit carrying shopping bags",
    focalPoint: "right center",
    overlayEnabled: false,
    headingColor: "#4C068C",
    taglineColor: "#FFFFFF",
    subheadingColor: "#4B5563",
    headingFontSize: 54,
    status: "active",
    position: 1,
    buttons: [primaryRed, purpleOutline],
  }),
  makeSlide("slide-home-refresh", {
    name: "Home Refresh",
    tagline: "HOME & KITCHEN",
    heading: "Make Home Feel Better",
    subheading: "Thoughtful essentials for everyday living, made beautifully simple.",
    desktopImage: homeAsset.url,
    altText: "Warm kitchenware and plants on a wooden counter",
    focalPoint: "right center",
    overlayColor: "#FFF8EE",
    overlayOpacity: 38,
    headingColor: "#3B0764",
    taglineColor: "#D31710",
    headingFontSize: 50,
    status: "active",
    position: 2,
    buttons: [createButton("primary"), { ...createButton("secondary"), text: "Shop Home" }],
  }),
  makeSlide("slide-baby-care", {
    name: "Baby Care Campaign",
    tagline: "BABY CARE",
    heading: "Little Things, Big Care",
    subheading: "Explore gentle everyday essentials for little ones.",
    desktopImage: babyAsset.url,
    altText: "Soft baby clothes and care essentials",
    focalPoint: "right center",
    overlayColor: "#F5F3FF",
    overlayOpacity: 40,
    headingColor: "#3B0764",
    taglineColor: "#D31710",
    status: "inactive",
    position: 3,
    buttons: [{ ...createButton("primary"), text: "Shop Baby Care" }, { ...createButton("secondary"), enabled: false }],
  }),
  makeSlide("slide-style-teaser", {
    name: "Style Teaser Draft",
    tagline: "COMING SOON",
    heading: "A Fresh Take on Everyday",
    subheading: "A first look at the styles arriving next.",
    desktopImage: fashionAsset.url,
    altText: "New season fashion collection",
    focalPoint: "right center",
    overlayEnabled: false,
    headingColor: "#4C068C",
    status: "draft",
    position: 4,
    buttons: [{ ...createButton("primary"), text: "Get Inspired" }, { ...createButton("secondary"), enabled: false }],
  }),
];

export function cloneSlide(slide: Slide): Slide {
  return JSON.parse(JSON.stringify(slide)) as Slide;
}

export function getDefaultSlides(): Slide[] {
  return defaultSlides.map(cloneSlide);
}

export function isValidLink(value: string): boolean {
  const link = value.trim();
  if (!link) return false;
  if (link.startsWith("#") || (link.startsWith("/") && !link.startsWith("//"))) return true;
  try {
    const url = new URL(link);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol);
  } catch {
    return false;
  }
}

export function validateSlide(slide: Slide): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!slide.name.trim()) errors["name"] = "Slide name is required.";
  if (!slide.heading.trim()) errors["heading"] = "Main heading is required.";
  if (!slide.desktopImage) errors["desktopImage"] = "Upload a desktop slider image.";
  slide.buttons.forEach((button, index) => {
    if (!button.enabled) return;
    if (!button.text.trim()) errors[`button${index + 1}Text`] = "Button text is required when enabled.";
    if (!isValidLink(button.link)) errors[`button${index + 1}Link`] = "Enter a valid URL, path, or #anchor.";
  });
  if (slide.startDate && slide.endDate && slide.startDate > slide.endDate) {
    errors["endDate"] = "End date must be on or after the start date.";
  }
  return errors;
}

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getVisibleSlides(slides: Slide[], at = new Date()): Slide[] {
  const today = localDateString(at);
  return slides
    .filter((slide) => slide.status === "active")
    .filter((slide) => !slide.startDate || slide.startDate <= today)
    .filter((slide) => !slide.endDate || slide.endDate >= today)
    .sort((a, b) => a.position - b.position);
}

export function getScheduleLabel(slide: Slide, at = new Date()): string {
  if (slide.status !== "active") return slide.status === "draft" ? "Draft" : "Hidden";
  const today = localDateString(at);
  if (slide.startDate && slide.startDate > today) return "Scheduled";
  if (slide.endDate && slide.endDate < today) return "Expired";
  return "Live now";
}

export function formatDate(value: string): string {
  if (!value) return "No date set";
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(date);
}
