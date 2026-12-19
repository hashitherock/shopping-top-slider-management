import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import {
  cloneSlide,
  defaultSettings,
  getDefaultSlides,
  type GlobalSettings,
  type Slide,
  type SlideStatus,
} from "@/lib/slider";

const STORAGE_KEY = "sholok.top-slider.v1";

interface StoredState {
  slides: Slide[];
  settings: GlobalSettings;
}

interface SliderStore extends StoredState {
  hydrated: boolean;
  storageError: string;
  saveSlide: (slide: Slide) => Slide;
  deleteSlide: (id: string) => void;
  duplicateSlide: (id: string) => void;
  updateStatus: (id: string, status: SlideStatus) => void;
  reorderSlides: (sourceId: string, targetId: string) => void;
  moveSlide: (id: string, direction: -1 | 1) => void;
  saveSettings: (settings: GlobalSettings) => void;
  resetDemo: () => void;
}

const SliderContext = createContext<SliderStore | null>(null);

function normalizePositions(slides: Slide[]): Slide[] {
  return slides.map((slide, index) => ({ ...slide, position: index + 1 }));
}

function normalizeSlide(value: Partial<Slide>, index: number): Slide {
  const fallback = getDefaultSlides()[0];
  if (!fallback) throw new Error("Default slide unavailable");
  const blank = cloneSlide(fallback);
  const buttons = value.buttons ?? blank.buttons;
  return {
    ...blank,
    ...value,
    id: typeof value.id === "string" && value.id ? value.id : `recovered-${index + 1}`,
    name: typeof value.name === "string" ? value.name : "Recovered slide",
    heading: typeof value.heading === "string" ? value.heading : "Untitled slide",
    desktopImage: typeof value.desktopImage === "string" ? value.desktopImage : "",
    buttons: [buttons[0] ?? blank.buttons[0], buttons[1] ?? blank.buttons[1]],
    position: index + 1,
  };
}

function readStoredState(): StoredState {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return { slides: getDefaultSlides(), settings: { ...defaultSettings } };
  const parsed = JSON.parse(raw) as Partial<StoredState>;
  if (!Array.isArray(parsed.slides)) throw new Error("Invalid saved slide list");
  return {
    slides: normalizePositions(parsed.slides.map((slide, index) => normalizeSlide(slide, index))),
    settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
  };
}

export function SliderProvider({ children }: { children: ReactNode }) {
  const [slides, setSlides] = useState<Slide[]>(getDefaultSlides);
  const [settings, setSettings] = useState<GlobalSettings>({ ...defaultSettings });
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    try {
      const stored = readStoredState();
      setSlides(stored.slides);
      setSettings(stored.settings);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      toast.error("Saved demo data could not be read. The default slides were restored.");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ slides, settings }));
      setStorageError("");
    } catch {
      setStorageError("Browser storage is full. Remove large uploaded images or old slides, then try again.");
    }
  }, [hydrated, slides, settings]);

  const saveSlide = useCallback((input: Slide) => {
    const now = new Date().toISOString();
    let saved: Slide = { ...input, updatedAt: now };
    setSlides((current) => {
      const existing = current.find((slide) => slide.id === input.id);
      saved = {
        ...saved,
        id: existing ? existing.id : input.id || `slide-${crypto.randomUUID()}`,
        createdAt: existing?.createdAt ?? now,
      };
      const remaining = current.filter((slide) => slide.id !== saved.id);
      const index = Math.min(Math.max(saved.position - 1, 0), remaining.length);
      remaining.splice(index, 0, saved);
      return normalizePositions(remaining);
    });
    return saved;
  }, []);

  const deleteSlide = useCallback((id: string) => {
    setSlides((current) => normalizePositions(current.filter((slide) => slide.id !== id)));
  }, []);

  const duplicateSlide = useCallback((id: string) => {
    setSlides((current) => {
      const source = current.find((slide) => slide.id === id);
      if (!source) return current;
      const now = new Date().toISOString();
      const copy: Slide = {
        ...cloneSlide(source),
        id: `slide-${crypto.randomUUID()}`,
        name: `${source.name} (Copy)`,
        status: "draft",
        position: current.length + 1,
        createdAt: now,
        updatedAt: now,
      };
      return [...current, copy];
    });
  }, []);

  const updateStatus = useCallback((id: string, status: SlideStatus) => {
    setSlides((current) =>
      current.map((slide) =>
        slide.id === id ? { ...slide, status, updatedAt: new Date().toISOString() } : slide,
      ),
    );
  }, []);

  const reorderSlides = useCallback((sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    setSlides((current) => {
      const from = current.findIndex((slide) => slide.id === sourceId);
      const to = current.findIndex((slide) => slide.id === targetId);
      if (from < 0 || to < 0) return current;
      const next = [...current];
      const [moved] = next.splice(from, 1);
      if (!moved) return current;
      next.splice(to, 0, moved);
      return normalizePositions(next);
    });
  }, []);

  const moveSlide = useCallback((id: string, direction: -1 | 1) => {
    setSlides((current) => {
      const index = current.findIndex((slide) => slide.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(index, 1);
      if (!moved) return current;
      next.splice(target, 0, moved);
      return normalizePositions(next);
    });
  }, []);

  const saveSettings = useCallback((next: GlobalSettings) => setSettings(next), []);

  const resetDemo = useCallback(() => {
    setSlides(getDefaultSlides());
    setSettings({ ...defaultSettings });
  }, []);

  const value = useMemo<SliderStore>(
    () => ({
      slides,
      settings,
      hydrated,
      storageError,
      saveSlide,
      deleteSlide,
      duplicateSlide,
      updateStatus,
      reorderSlides,
      moveSlide,
      saveSettings,
      resetDemo,
    }),
    [slides, settings, hydrated, storageError, saveSlide, deleteSlide, duplicateSlide, updateStatus, reorderSlides, moveSlide, saveSettings, resetDemo],
  );

  return <SliderContext.Provider value={value}>{children}</SliderContext.Provider>;
}

export function useSliderStore(): SliderStore {
  const store = useContext(SliderContext);
  if (!store) throw new Error("useSliderStore must be used inside SliderProvider");
  return store;
}
