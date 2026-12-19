import { describe, expect, it } from "vitest";

import { createBlankSlide, getVisibleSlides, isValidLink, validateSlide } from "@/lib/slider";

function validSlide(id = "slide-1") {
  return { ...createBlankSlide(1), id, name: "Campaign", heading: "Shop the collection", desktopImage: "data:image/webp;base64,abc" };
}

describe("slide validation", () => {
  it("requires a name, heading, and desktop image", () => {
    const errors = validateSlide(createBlankSlide());
    expect(errors["name"]).toBe("Slide name is required.");
    expect(errors["heading"]).toBe("Main heading is required.");
    expect(errors["desktopImage"]).toBe("Upload a desktop slider image.");
  });

  it("requires text and a valid link only for enabled CTA buttons", () => {
    const slide = validSlide();
    slide.buttons[0] = { ...slide.buttons[0], enabled: true, text: "", link: "javascript:alert(1)" };
    slide.buttons[1] = { ...slide.buttons[1], enabled: false, text: "", link: "" };
    const errors = validateSlide(slide);
    expect(errors["button1Text"]).toBeDefined();
    expect(errors["button1Link"]).toBeDefined();
    expect(errors["button2Text"]).toBeUndefined();
    expect(errors["button2Link"]).toBeUndefined();
  });

  it("allows both CTA buttons to be disabled", () => {
    const slide = validSlide();
    slide.buttons = slide.buttons.map((button) => ({ ...button, enabled: false, text: "", link: "" })) as typeof slide.buttons;
    expect(validateSlide(slide)).toEqual({});
  });

  it("rejects an end date before the start date", () => {
    const slide = { ...validSlide(), startDate: "2026-12-20", endDate: "2026-12-19" };
    expect(validateSlide(slide)["endDate"]).toBe("End date must be on or after the start date.");
  });

  it("accepts safe web links, local paths, and anchors", () => {
    expect(isValidLink("https://sholok.example/shop")).toBe(true);
    expect(isValidLink("/collections/new")).toBe(true);
    expect(isValidLink("#new-season")).toBe(true);
    expect(isValidLink("javascript:alert(1)")).toBe(false);
    expect(isValidLink("//external.example")).toBe(false);
  });
});

describe("storefront visibility", () => {
  const at = new Date(2026, 11, 19);

  it("shows only active slides inside their display period", () => {
    const live = { ...validSlide("live"), status: "active" as const, startDate: "2026-12-19", endDate: "2026-12-19" };
    const scheduled = { ...validSlide("scheduled"), status: "active" as const, startDate: "2026-12-20" };
    const expired = { ...validSlide("expired"), status: "active" as const, endDate: "2026-12-18" };
    const inactive = { ...validSlide("inactive"), status: "inactive" as const };
    const draft = { ...validSlide("draft"), status: "draft" as const };
    expect(getVisibleSlides([scheduled, live, expired, inactive, draft], at).map((slide) => slide.id)).toEqual(["live"]);
  });

  it("uses display position order", () => {
    const second = { ...validSlide("second"), status: "active" as const, position: 2 };
    const first = { ...validSlide("first"), status: "active" as const, position: 1 };
    expect(getVisibleSlides([second, first], at).map((slide) => slide.id)).toEqual(["first", "second"]);
  });
});
