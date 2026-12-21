import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SliderProvider, useSliderStore } from "@/lib/slider-store";

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("local slider operations", () => {
  it("duplicates consecutive slides as independent drafts with two CTA configurations", () => {
    const { result } = renderHook(useSliderStore, { wrapper: SliderProvider });
    act(() => result.current.duplicateSlide("slide-baby-care"));
    act(() => result.current.duplicateSlide("slide-style-teaser"));
    expect(result.current.slides).toHaveLength(6);
    const copies = result.current.slides.slice(4);
    expect(copies.map((slide) => slide.name)).toEqual(["Baby Care Campaign (Copy)", "Style Teaser Draft (Copy)"]);
    expect(copies.every((slide) => slide.status === "draft" && slide.buttons.length === 2)).toBe(true);
    expect(copies[0]?.id).not.toBe(copies[1]?.id);
  });

  it("inserts and updates slides at their requested display position", () => {
    const { result } = renderHook(useSliderStore, { wrapper: SliderProvider });
    const slide = result.current.slides[0];
    if (!slide) throw new Error("Missing seed slide");
    act(() => result.current.saveSlide({ ...slide, id: "", name: "New campaign", position: 2 }));
    expect(result.current.slides[1]?.name).toBe("New campaign");
    act(() => result.current.saveSlide({ ...slide, position: 5 }));
    expect(result.current.slides[4]?.id).toBe(slide.id);
    expect(result.current.slides.map((item) => item.position)).toEqual([1, 2, 3, 4, 5]);
  });

  it("reorders and deletes slides without gaps and persists the result", () => {
    const { result } = renderHook(useSliderStore, { wrapper: SliderProvider });
    act(() => result.current.reorderSlides("slide-baby-care", "slide-new-season"));
    expect(result.current.slides[0]?.id).toBe("slide-baby-care");
    act(() => result.current.deleteSlide("slide-home-refresh"));
    expect(result.current.slides.map((item) => item.position)).toEqual([1, 2, 3]);
    const saved = JSON.parse(window.localStorage.getItem("sholok.top-slider.v1") ?? "{}");
    expect(saved.slides.map((item: { id: string }) => item.id)).toEqual(result.current.slides.map((item) => item.id));
  });
});
