import { useEffect, useMemo, useRef, useState } from "react";
import { useBlocker, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  WandSparkles,
  ArrowLeft,
  CalendarDays,
  Copy,
  Eye,
  Image as ImageIcon,
  Info,
  LayoutTemplate,
  MousePointer2,
  Palette,
  RotateCcw,
  Save,
  Trash2,
  Type,
} from "lucide-react";
import { toast } from "sonner";

import { ColorField, Field, FormSection, SelectField } from "@/components/form-controls";
import { ImageUpload } from "@/components/image-upload";
import { LivePreviewPanel, SlideIcon } from "@/components/slider-preview";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cloneSlide, createBlankSlide, validateSlide, type CTASettings, type IconName, type Slide, type SlideStatus } from "@/lib/slider";
import { useSliderStore } from "@/lib/slider-store";

const iconOptions: { value: IconName; label: string }[] = [
  { value: "none", label: "No icon" },
  { value: "arrow-right", label: "Arrow right" },
  { value: "shopping-bag", label: "Shopping bag" },
  { value: "sparkles", label: "Sparkles" },
  { value: "tag", label: "Tag" },
  { value: "heart", label: "Heart" },
  { value: "star", label: "Star" },
  { value: "zap", label: "Lightning" },
  { value: "gift", label: "Gift" },
];

function ToggleRow({ id, label, description, checked, onChange }: { id: string; label: string; description?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/25 px-4 py-3">
      <div className="min-w-0">
        <Label htmlFor={id} className="cursor-pointer text-sm font-medium">{label}</Label>
        {description ? <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p> : null}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

interface CtaEditorProps {
  button: CTASettings;
  index: 0 | 1;
  onChange: (button: CTASettings) => void;
  errors: Record<string, string>;
}

function CtaEditor({ button, index, onChange, errors }: CtaEditorProps) {
  const number = index + 1;
  function update<K extends keyof CTASettings>(key: K, value: CTASettings[K]) {
    onChange({ ...button, [key]: value });
  }
  return (
    <div className="space-y-5">
      <ToggleRow
        id={`button-${number}-enabled`}
        label={`Show Button ${number} on this slide`}
        description={button.enabled ? "This button is visible in the preview and storefront." : "Hidden without leaving an empty space."}
        checked={button.enabled}
        onChange={(checked) => update("enabled", checked)}
      />
      <div className={button.enabled ? "space-y-5" : "pointer-events-none space-y-5 opacity-45"} aria-disabled={!button.enabled}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Button text" htmlFor={`button-${number}-text`} error={errors[`button${number}Text`]}>
            <Input id={`button-${number}-text`} value={button.text} disabled={!button.enabled} onChange={(event) => update("text", event.target.value)} placeholder="Shop Now" />
          </Field>
          <Field label="Button link / URL" htmlFor={`button-${number}-link`} error={errors[`button${number}Link`]} hint="Use https://, a /path, #anchor, mailto: or tel:">
            <Input id={`button-${number}-link`} value={button.link} disabled={!button.enabled} onChange={(event) => update("link", event.target.value)} placeholder="https://example.com/collection" />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <SelectField label="Button icon" id={`button-${number}-icon`} value={button.icon} disabled={!button.enabled} onChange={(value) => update("icon", value as IconName)} options={iconOptions} />
          <SelectField label="Icon position" id={`button-${number}-icon-position`} value={button.iconPosition} disabled={!button.enabled} onChange={(value) => update("iconPosition", value as CTASettings["iconPosition"])} options={[{ value: "left", label: "Left" }, { value: "right", label: "Right" }]} />
          <SelectField label="Open link in" id={`button-${number}-target`} value={button.target} disabled={!button.enabled} onChange={(value) => update("target", value as CTASettings["target"])} options={[{ value: "same", label: "Same tab" }, { value: "new", label: "New tab" }]} />
        </div>
        <SelectField label="Button style" id={`button-${number}-style`} value={button.style} disabled={!button.enabled} onChange={(value) => update("style", value as CTASettings["style"])} options={[{ value: "primary", label: "Primary — filled" }, { value: "secondary", label: "Secondary — filled" }, { value: "outline", label: "Outline" }]} />
        <div className="grid gap-4 sm:grid-cols-2">
          <ColorField label="Background color" id={`button-${number}-bg`} value={button.backgroundColor} onChange={(value) => update("backgroundColor", value)} />
          <ColorField label="Text color" id={`button-${number}-color`} value={button.textColor} onChange={(value) => update("textColor", value)} />
          <ColorField label="Hover background" id={`button-${number}-hover-bg`} value={button.hoverBackgroundColor} onChange={(value) => update("hoverBackgroundColor", value)} />
          <ColorField label="Hover text" id={`button-${number}-hover-color`} value={button.hoverTextColor} onChange={(value) => update("hoverTextColor", value)} />
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          <SlideIcon name={button.icon} />
          <span>Button preview and validation update immediately in the live panel.</span>
        </div>
      </div>
    </div>
  );
}

interface SlideEditorProps {
  initialSlide?: Slide;
}

export function SlideEditor({ initialSlide }: SlideEditorProps) {
  const navigate = useNavigate();
  const { slides, saveSlide, deleteSlide, duplicateSlide, storageError } = useSliderStore();
  const original = useMemo(() => initialSlide ? cloneSlide(initialSlide) : createBlankSlide(slides.length + 1), [initialSlide, slides.length]);
  const [draft, setDraft] = useState<Slide>(() => cloneSlide(original));
  const [baseline, setBaseline] = useState(() => JSON.stringify(original));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [discardAction, setDiscardAction] = useState<"cancel" | "reset" | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const editorHeading = useRef<HTMLHeadingElement>(null);
  const dirty = JSON.stringify(draft) !== baseline;
  const editing = Boolean(initialSlide);
  const leaving = useRef(false);
  const blocker = useBlocker({
    shouldBlockFn: () => dirty && !leaving.current,
    withResolver: true,
    enableBeforeUnload: dirty,
  });

  useEffect(() => {
    function warn(event: BeforeUnloadEvent) {
      if (!dirty) return;
      event.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update<K extends keyof Slide>(key: K, value: Slide[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function updateButton(index: 0 | 1, button: CTASettings) {
    setDraft((current) => {
      const buttons = [...current.buttons] as [CTASettings, CTASettings];
      buttons[index] = button;
      return { ...current, buttons };
    });
    setErrors((current) => {
      const next = { ...current };
      delete next[`button${index + 1}Text`];
      delete next[`button${index + 1}Link`];
      return next;
    });
  }

  function commit(status?: SlideStatus) {
    const next = { ...draft, status: status ?? draft.status };
    const nextErrors = validateSlide(next);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check the highlighted fields before saving.");
      const firstKey = Object.keys(nextErrors)[0];
      const targets: Record<string, string> = {
        name: "slide-name",
        heading: "slide-heading",
        desktopImage: "desktop-image",
        button1Text: "button-1-text",
        button1Link: "button-1-link",
        button2Text: "button-2-text",
        button2Link: "button-2-link",
        endDate: "end-date",
      };
      if (firstKey && targets[firstKey]) document.getElementById(targets[firstKey])?.focus();
      return;
    }
    leaving.current = true;
    saveSlide(next);
    setBaseline(JSON.stringify(next));
    toast.success(editing ? "Slide updated successfully." : status === "draft" || next.status === "draft" ? "Slide saved as a draft." : "Slide created successfully.");
    void navigate({ to: "/" });
  }

  function requestCancel() {
    if (dirty) setDiscardAction("cancel");
    else void navigate({ to: "/" });
  }

  function confirmDiscard() {
    if (discardAction === "reset") {
      setDraft(cloneSlide(original));
      setBaseline(JSON.stringify(original));
      setErrors({});
      toast.success("Form reset to its saved values.");
      editorHeading.current?.focus();
    } else if (discardAction === "cancel") {
      leaving.current = true;
      void navigate({ to: "/" });
    }
    setDiscardAction(null);
  }

  function handleDuplicate() {
    if (!initialSlide) return;
    leaving.current = true;
    duplicateSlide(initialSlide.id);
    toast.success("Slide duplicated as a draft.");
    void navigate({ to: "/" });
  }

  return (
    <div className="mx-auto max-w-[1660px]">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Button type="button" variant="ghost" size="sm" onClick={requestCancel} className="-ml-2 mb-2 text-muted-foreground">
            <ArrowLeft /> Back to slides
          </Button>
          <h1 ref={editorHeading} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-hidden">{editing ? "Edit slide" : "Create a new slide"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{editing ? `Update “${initialSlide?.name}” and preview every change.` : "Build a homepage banner with responsive content and two independent CTAs."}</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs text-muted-foreground shadow-card">
          <span className={dirty ? "size-2 rounded-full bg-warning" : "size-2 rounded-full bg-success"} />
          {dirty ? "Unsaved changes" : "All changes saved"}
        </div>
      </div>

      {storageError ? (
        <div className="mb-5 flex gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive" role="alert">
          <AlertCircle className="mt-0.5 size-4 shrink-0" /> {storageError}
        </div>
      ) : null}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(430px,0.82fr)]">
        <div className="min-w-0 space-y-5">
          <FormSection title="Basic information" description="The internal name helps your team identify this slide and never appears on the storefront." icon={<Info className="size-4" />}>
            <div className="space-y-4">
              <Field label="Slide name" htmlFor="slide-name" error={errors["name"]}>
                <Input id="slide-name" value={draft.name} onChange={(event) => update("name", event.target.value)} placeholder="e.g. Summer Campaign 2026" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Slide tagline" htmlFor="slide-tagline" optional>
                  <Input id="slide-tagline" value={draft.tagline} onChange={(event) => update("tagline", event.target.value)} placeholder="NEW SEASON EDIT" />
                </Field>
                <Field label="Main heading" htmlFor="slide-heading" error={errors["heading"]}>
                  <Input id="slide-heading" value={draft.heading} onChange={(event) => update("heading", event.target.value)} placeholder="Discover Your Everyday Style" />
                </Field>
              </div>
              <Field label="Sub heading" htmlFor="slide-subheading" optional>
                <Textarea id="slide-subheading" value={draft.subheading} onChange={(event) => update("subheading", event.target.value)} placeholder="A short supporting message for this campaign." rows={2} />
              </Field>
              <Field label="Short description" htmlFor="slide-description" optional>
                <Textarea id="slide-description" value={draft.description} onChange={(event) => update("description", event.target.value)} placeholder="Add extra context only when the design needs it." rows={2} />
              </Field>
            </div>
          </FormSection>

          <FormSection title="Slider images" description="Upload separate artwork for large and small screens. Files stay in this browser." icon={<ImageIcon className="size-4" />}>
            <div className="space-y-5">
              <ImageUpload id="desktop-image" label="Desktop slider image" value={draft.desktopImage} onChange={(value) => update("desktopImage", value)} recommended="Recommended: 1920 × 600 px or 16:5 aspect ratio." error={errors["desktopImage"]} />
              <ImageUpload id="mobile-image" label="Mobile slider image" value={draft.mobileImage} onChange={(value) => update("mobileImage", value)} recommended="Recommended: 4:5 or 3:4. If empty, the desktop image is used." optional mobile />
              <Field label="Image alt text" htmlFor="image-alt" hint="Describe the image for visitors using screen readers.">
                <Input id="image-alt" value={draft.altText} onChange={(event) => update("altText", event.target.value)} placeholder="Woman browsing the new season collection" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField label="Image focal point" id="focal-point" value={draft.focalPoint} onChange={(value) => update("focalPoint", value)} options={[
                  { value: "left top", label: "Left top" }, { value: "center top", label: "Center top" }, { value: "right top", label: "Right top" },
                  { value: "left center", label: "Left center" }, { value: "center", label: "Center" }, { value: "right center", label: "Right center" },
                  { value: "left bottom", label: "Left bottom" }, { value: "center bottom", label: "Center bottom" }, { value: "right bottom", label: "Right bottom" },
                ]} />
                <SelectField label="Background image fit" id="image-fit" value={draft.imageFit} onChange={(value) => update("imageFit", value as Slide["imageFit"])} options={[{ value: "cover", label: "Cover — fill the frame" }, { value: "contain", label: "Contain — show full image" }]} />
              </div>
              <ToggleRow id="overlay-enabled" label="Enable image overlay" description="Adds a configurable color layer between the image and text." checked={draft.overlayEnabled} onChange={(checked) => update("overlayEnabled", checked)} />
              {draft.overlayEnabled ? (
                <div className="grid items-end gap-4 sm:grid-cols-2">
                  <ColorField label="Overlay color" id="overlay-color" value={draft.overlayColor} onChange={(value) => update("overlayColor", value)} />
                  <Field label={`Overlay opacity · ${draft.overlayOpacity}%`} htmlFor="overlay-opacity">
                    <Slider id="overlay-opacity" min={0} max={100} step={1} value={[draft.overlayOpacity]} onValueChange={(value) => update("overlayOpacity", value[0] ?? 0)} />
                  </Field>
                </div>
              ) : null}
            </div>
          </FormSection>

          <FormSection title="Text display" description="Control alignment, color, scale, and line length for readable campaign messaging." icon={<Type className="size-4" />}>
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField label="Text alignment" id="text-alignment" value={draft.textAlign} onChange={(value) => update("textAlign", value as Slide["textAlign"])} options={[{ value: "left", label: "Left" }, { value: "center", label: "Center" }, { value: "right", label: "Right" }]} />
                <SelectField label="Vertical alignment" id="vertical-alignment" value={draft.verticalAlign} onChange={(value) => update("verticalAlign", value as Slide["verticalAlign"])} options={[{ value: "top", label: "Top" }, { value: "center", label: "Center" }, { value: "bottom", label: "Bottom" }]} />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <ColorField label="Heading color" id="heading-color" value={draft.headingColor} onChange={(value) => update("headingColor", value)} />
                <ColorField label="Tagline color" id="tagline-color" value={draft.taglineColor} onChange={(value) => update("taglineColor", value)} />
                <ColorField label="Subheading color" id="subheading-color" value={draft.subheadingColor} onChange={(value) => update("subheadingColor", value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Heading size (px)" htmlFor="heading-size"><Input id="heading-size" type="number" min={24} max={88} value={draft.headingFontSize} onChange={(event) => update("headingFontSize", Number(event.target.value))} /></Field>
                <Field label="Subheading size (px)" htmlFor="subheading-size"><Input id="subheading-size" type="number" min={12} max={32} value={draft.subheadingFontSize} onChange={(event) => update("subheadingFontSize", Number(event.target.value))} /></Field>
                <Field label="Text max width (px)" htmlFor="text-width"><Input id="text-width" type="number" min={280} max={900} step={10} value={draft.textMaxWidth} onChange={(event) => update("textMaxWidth", Number(event.target.value))} /></Field>
              </div>
            </div>
          </FormSection>

          <FormSection title="Call-to-action buttons" description="Exactly two independent configurations. Enable either, both, or neither." icon={<MousePointer2 className="size-4" />}>
            <Tabs defaultValue="button1">
              <TabsList className="grid h-auto w-full grid-cols-2">
                <TabsTrigger value="button1" className="gap-2 py-2"><span className={draft.buttons[0].enabled ? "size-2 rounded-full bg-success" : "size-2 rounded-full bg-muted-foreground"} />Button 1 · Primary</TabsTrigger>
                <TabsTrigger value="button2" className="gap-2 py-2"><span className={draft.buttons[1].enabled ? "size-2 rounded-full bg-success" : "size-2 rounded-full bg-muted-foreground"} />Button 2 · Secondary</TabsTrigger>
              </TabsList>
              <TabsContent value="button1" className="pt-5"><CtaEditor button={draft.buttons[0]} index={0} onChange={(button) => updateButton(0, button)} errors={errors} /></TabsContent>
              <TabsContent value="button2" className="pt-5"><CtaEditor button={draft.buttons[1]} index={1} onChange={(button) => updateButton(1, button)} errors={errors} /></TabsContent>
            </Tabs>
          </FormSection>

          <FormSection title="Display settings" description="Choose visibility, ordering, and an optional display period. End dates include the full day." icon={<CalendarDays className="size-4" />}>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField label="Slide status" id="slide-status" value={draft.status} onChange={(value) => update("status", value as SlideStatus)} options={[{ value: "active", label: "Active — eligible for storefront" }, { value: "inactive", label: "Inactive — hidden" }, { value: "draft", label: "Draft — hidden" }]} />
                <Field label="Display position" htmlFor="slide-position" hint={`Choose 1 to ${slides.length + (editing ? 0 : 1)}.`}>
                  <Input id="slide-position" type="number" min={1} max={slides.length + (editing ? 0 : 1)} value={draft.position} onChange={(event) => update("position", Number(event.target.value))} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Start date" htmlFor="start-date" optional><Input id="start-date" type="date" value={draft.startDate} max={draft.endDate || undefined} onChange={(event) => update("startDate", event.target.value)} /></Field>
                <Field label="End date" htmlFor="end-date" optional error={errors["endDate"]}><Input id="end-date" type="date" value={draft.endDate} min={draft.startDate || undefined} onChange={(event) => update("endDate", event.target.value)} /></Field>
              </div>
              <p className="rounded-lg bg-accent/60 px-3 py-2 text-xs leading-relaxed text-accent-foreground">Only active slides inside their display period appear on the homepage preview.</p>
            </div>
          </FormSection>

          <FormSection title="Animation" description="Use subtle motion to introduce content without slowing down the shopping experience." icon={<WandSparkles className="size-4" />}>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField label="Slide transition" id="slide-transition" value={draft.transition} onChange={(value) => update("transition", value as Slide["transition"])} options={[{ value: "fade", label: "Fade" }, { value: "slide", label: "Slide" }]} />
                <SelectField label="Text animation" id="text-animation" value={draft.textAnimation} onChange={(value) => update("textAnimation", value as Slide["textAnimation"])} options={[{ value: "fade-in", label: "Fade in" }, { value: "slide-up", label: "Slide up" }, { value: "slide-left", label: "Slide left" }, { value: "none", label: "None" }]} />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <SelectField label="Button animation" id="button-animation" value={draft.buttonAnimation} onChange={(value) => update("buttonAnimation", value as Slide["buttonAnimation"])} options={[{ value: "fade-in", label: "Fade in" }, { value: "slide-up", label: "Slide up" }, { value: "none", label: "None" }]} />
                <Field label="Duration (ms)" htmlFor="animation-duration"><Input id="animation-duration" type="number" min={0} max={2000} step={100} value={draft.animationDuration} onChange={(event) => update("animationDuration", Number(event.target.value))} /></Field>
                <Field label="Delay (ms)" htmlFor="animation-delay"><Input id="animation-delay" type="number" min={0} max={2000} step={50} value={draft.animationDelay} onChange={(event) => update("animationDelay", Number(event.target.value))} /></Field>
              </div>
            </div>
          </FormSection>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-card">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => dirty ? setDiscardAction("reset") : toast.info("The form already matches its saved values.")}><RotateCcw /> Reset form</Button>
              <Button type="button" variant="outline" onClick={requestCancel}>Cancel</Button>
              {editing ? <Button type="button" variant="outline" onClick={handleDuplicate}><Copy /> Duplicate</Button> : null}
              {editing ? <Button type="button" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleteOpen(true)}><Trash2 /> Delete</Button> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => setPreviewOpen(true)}><Eye /> Preview slide</Button>
              <Button type="button" variant="secondary" onClick={() => commit("draft")}><Save /> Save as draft</Button>
              <Button type="button" onClick={() => commit()}><Save /> {editing ? "Update slide" : "Save slide"}</Button>
            </div>
          </div>
        </div>

        <aside className="min-w-0 xl:sticky xl:top-24">
          <LivePreviewPanel slide={draft} />
          <div className="mt-4 flex gap-3 rounded-xl border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
            <LayoutTemplate className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>Preview text scales for each device. The storefront preview also respects scheduling, status, autoplay, and navigation settings.</p>
          </div>
        </aside>
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-5xl p-4 sm:p-6">
          <DialogHeader><DialogTitle>Slide preview</DialogTitle><DialogDescription>Test every viewport without saving your current changes.</DialogDescription></DialogHeader>
          <LivePreviewPanel slide={draft} />
        </DialogContent>
      </Dialog>

      <AlertDialog open={discardAction !== null} onOpenChange={(open) => !open && setDiscardAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>{discardAction === "reset" ? "Reset this form?" : "Discard unsaved changes?"}</AlertDialogTitle><AlertDialogDescription>{discardAction === "reset" ? "Every field will return to its last saved value. This cannot be undone." : "Your current edits will be lost if you leave this page."}</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Keep editing</AlertDialogCancel><AlertDialogAction onClick={confirmDiscard} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{discardAction === "reset" ? "Reset form" : "Discard changes"}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={blocker.status === "blocked"}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle><AlertDialogDescription>Your current edits will be lost if you leave this page.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel onClick={() => blocker.reset?.()}>Keep editing</AlertDialogCancel><AlertDialogAction onClick={() => blocker.proceed?.()} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Discard changes</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete “{initialSlide?.name}”?</AlertDialogTitle><AlertDialogDescription>This permanently removes the slide from this browser. Its uploaded images will also be removed from local storage.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { leaving.current = true; if (initialSlide) deleteSlide(initialSlide.id); toast.success("Slide deleted."); void navigate({ to: "/" }); }}>Delete slide</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
