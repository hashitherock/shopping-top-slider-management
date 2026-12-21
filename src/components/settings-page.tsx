import { useMemo, useState } from "react";
import { Link, useBlocker } from "@tanstack/react-router";
import { Eye, HardDrive, Info, RotateCcw, Save, Settings2 } from "lucide-react";
import { toast } from "sonner";

import { SlidePreview } from "@/components/slider-preview";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { defaultSettings, getVisibleSlides, type GlobalSettings } from "@/lib/slider";
import { useSliderStore } from "@/lib/slider-store";

function SettingRow({ id, title, description, checked, onChange }: { id: string; title: string; description: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <div className="flex items-center justify-between gap-5 border-b py-4 last:border-0"><div><Label htmlFor={id} className="cursor-pointer text-sm font-medium">{title}</Label><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p></div><Switch id={id} checked={checked} onCheckedChange={onChange} /></div>;
}

export function SettingsPage() {
  const { settings, slides, saveSettings, resetDemo, storageError } = useSliderStore();
  const [draft, setDraft] = useState<GlobalSettings>({ ...settings });
  const [resetOpen, setResetOpen] = useState(false);
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(settings), [draft, settings]);
  const blocker = useBlocker({ shouldBlockFn: () => dirty, withResolver: true, enableBeforeUnload: dirty });
  const previewSlide = getVisibleSlides(slides)[0];

  function update<K extends keyof GlobalSettings>(key: K, value: GlobalSettings[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function save() {
    saveSettings(draft);
    toast.success("Global slider settings saved.");
  }

  return (
    <div className="mx-auto max-w-[1240px]">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-primary">Homepage behavior</p><h1 className="text-2xl font-bold tracking-tight">Global Slider Settings</h1><p className="mt-1 text-sm text-muted-foreground">Configure playback and navigation for the entire homepage slider.</p></div><Button onClick={save} disabled={!dirty}><Save /> Save settings</Button></div>
      {storageError ? <p className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">{storageError}</p> : null}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="space-y-5">
          <section className="rounded-xl border bg-card p-5 shadow-card sm:p-6"><div className="mb-2 flex items-center gap-3"><div className="grid size-9 place-items-center rounded-lg bg-accent text-primary"><Settings2 className="size-4" /></div><div><h2 className="font-semibold">Visibility & autoplay</h2><p className="text-xs text-muted-foreground">Control when and how campaigns advance.</p></div></div>
            <SettingRow id="slider-enabled" title="Enable homepage slider" description="Turn the entire storefront slider on or off without deleting slides." checked={draft.enabled} onChange={(value) => update("enabled", value)} />
            <SettingRow id="autoplay" title="Autoplay slides" description="Advance automatically. Visitors who prefer reduced motion always start paused." checked={draft.autoplay} onChange={(value) => update("autoplay", value)} />
            <div className="grid gap-4 border-b py-4 sm:grid-cols-2"><div><Label htmlFor="autoplay-interval" className="text-sm font-medium">Autoplay interval</Label><p className="mt-1 text-xs text-muted-foreground">Time each slide remains visible.</p></div><Select value={String(draft.autoplayInterval)} onValueChange={(value) => update("autoplayInterval", Number(value))} disabled={!draft.autoplay}><SelectTrigger id="autoplay-interval"><SelectValue /></SelectTrigger><SelectContent>{[4, 5, 6, 8].map((seconds) => <SelectItem key={seconds} value={String(seconds)}>{seconds} seconds</SelectItem>)}</SelectContent></Select></div>
            <div className="py-5"><div className="mb-4 flex items-center justify-between"><div><Label htmlFor="transition-speed" className="text-sm font-medium">Transition speed</Label><p className="mt-1 text-xs text-muted-foreground">Animation timing between campaigns.</p></div><span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold">{draft.transitionSpeed} ms</span></div><Slider id="transition-speed" min={200} max={1500} step={100} value={[draft.transitionSpeed]} onValueChange={(value) => update("transitionSpeed", value[0] ?? 600)} /><div className="mt-2 flex justify-between text-[11px] text-muted-foreground"><span>Faster</span><span>Slower</span></div></div>
          </section>
          <section className="rounded-xl border bg-card p-5 shadow-card sm:p-6"><h2 className="font-semibold">Navigation & interaction</h2><p className="mt-1 text-xs text-muted-foreground">Choose the controls available to storefront visitors.</p><div className="mt-2">
            <SettingRow id="show-arrows" title="Show navigation arrows" description="Let visitors move to the previous or next slide." checked={draft.showArrows} onChange={(value) => update("showArrows", value)} />
            <SettingRow id="show-dots" title="Show pagination dots" description="Show slide count and allow direct navigation." checked={draft.showDots} onChange={(value) => update("showDots", value)} />
            <SettingRow id="pause-hover" title="Pause on mouse hover" description="Temporarily stop autoplay while a visitor is reading." checked={draft.pauseOnHover} onChange={(value) => update("pauseOnHover", value)} />
            <SettingRow id="pause-touch" title="Pause on touch interaction" description="Stop autoplay when a mobile visitor touches the slider." checked={draft.pauseOnTouch} onChange={(value) => update("pauseOnTouch", value)} />
            <SettingRow id="infinite-loop" title="Infinite loop" description="Return to the first slide after the last one." checked={draft.infiniteLoop} onChange={(value) => update("infiniteLoop", value)} />
          </div></section>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-card"><Button variant="outline" onClick={() => { setDraft({ ...settings }); toast.success("Unsaved settings changes discarded."); }} disabled={!dirty}><RotateCcw /> Reset changes</Button><div className="flex gap-2"><Button variant="outline" onClick={() => { setDraft({ ...defaultSettings }); toast.info("Default values loaded. Save to apply them."); }}>Load defaults</Button><Button onClick={save} disabled={!dirty}><Save /> Save settings</Button></div></div>
        </div>
        <aside className="space-y-5 lg:sticky lg:top-24">
          <section className="overflow-hidden rounded-xl border bg-card shadow-card"><div className="flex items-center justify-between border-b px-4 py-3"><div><h2 className="text-sm font-semibold">Current storefront state</h2><p className="text-xs text-muted-foreground">Uses your last saved settings</p></div><Button asChild variant="ghost" size="sm"><Link to="/preview"><Eye /> Full preview</Link></Button></div><div className="p-3">{previewSlide ? <SlidePreview slide={previewSlide} device="desktop" className="min-h-[260px] rounded-lg" priority={false} /> : <div className="grid min-h-[260px] place-items-center rounded-lg bg-muted p-5 text-center text-sm text-muted-foreground">No live slide is available.</div>}</div><div className="border-t px-4 py-3 text-xs text-muted-foreground">{settings.enabled ? `${settings.autoplay ? `Autoplay every ${settings.autoplayInterval}s` : "Manual playback"} · ${settings.showArrows ? "Arrows" : "No arrows"} · ${settings.showDots ? "Dots" : "No dots"}` : "Homepage slider disabled"}</div></section>
          <section className="rounded-xl border bg-card p-5 shadow-card"><div className="flex gap-3"><HardDrive className="mt-0.5 size-5 shrink-0 text-primary" /><div><h2 className="text-sm font-semibold">Local demo storage</h2><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Slides, uploaded images, and settings are saved only in this browser. Clearing browser data removes them.</p></div></div><Button variant="outline" className="mt-4 w-full text-destructive hover:text-destructive" onClick={() => setResetOpen(true)}>Reset all demo data</Button></section>
          <div className="flex gap-3 rounded-xl bg-accent/60 p-4 text-xs leading-relaxed text-accent-foreground"><Info className="mt-0.5 size-4 shrink-0" /><p>Individual slide transitions and content animations remain configurable inside each slide.</p></div>
        </aside>
      </div>
      <AlertDialog open={blocker.status === "blocked"}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Discard unsaved settings?</AlertDialogTitle><AlertDialogDescription>Your changes will be lost if you leave without saving.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel onClick={() => blocker.reset?.()}>Keep editing</AlertDialogCancel><AlertDialogAction onClick={() => blocker.proceed?.()}>Discard changes</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Reset all demo data?</AlertDialogTitle><AlertDialogDescription>This restores the original four slides and global settings. Every slide you created, edited, or uploaded in this browser will be removed.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { resetDemo(); setDraft({ ...defaultSettings }); setResetOpen(false); toast.success("Demo data restored."); }}>Reset everything</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </div>
  );
}
