import { useEffect, useMemo, useState, type DragEvent } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  GripVertical,
  Images,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { SlidePreview } from "@/components/slider-preview";
import { StatsCards } from "@/components/stats-cards";
import { StatusBadge } from "@/components/status-badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { getScheduleLabel, type Slide, type SlideStatus } from "@/lib/slider";
import { useSliderStore } from "@/lib/slider-store";

const PAGE_SIZE = 6;
type Filter = "all" | SlideStatus;

function isFilter(value: string | undefined): value is Filter {
  return value === "all" || value === "active" || value === "inactive" || value === "draft";
}

export function ManagementPage() {
  const { slides, deleteSlide, duplicateSlide, updateStatus, reorderSlides, moveSlide, storageError } = useSliderStore();
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const [preview, setPreview] = useState<Slide | null>(null);
  const [deleting, setDeleting] = useState<Slide | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const query = search.q ?? "";
  const filter: Filter = isFilter(search.status) ? search.status : "all";
  const page = Math.max(1, search.page);

  const ordered = useMemo(() => [...slides].sort((a, b) => a.position - b.position), [slides]);
  const filtered = useMemo(() => ordered.filter((slide) => {
    const matchesStatus = filter === "all" || slide.status === filter;
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || slide.heading.toLowerCase().includes(term) || slide.tagline.toLowerCase().includes(term);
    return matchesStatus && matchesQuery;
  }), [ordered, filter, query]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const counts = {
    total: slides.length,
    active: slides.filter((slide) => slide.status === "active").length,
    inactive: slides.filter((slide) => slide.status === "inactive").length,
    draft: slides.filter((slide) => slide.status === "draft").length,
  };

  useEffect(() => {
    if (page > totalPages) updateSearch({ page: totalPages });
  });

  function updateSearch(next: { q?: string; status?: Filter; page?: number }) {
    const nextQuery = next.q ?? query;
    const nextFilter = next.status ?? filter;
    const nextPage = next.page ?? 1;
    void navigate({
      to: "/",
      search: {
        ...(nextQuery.trim() ? { q: nextQuery } : {}),
        ...(nextFilter !== "all" ? { status: nextFilter } : {}),
        page: nextPage,
      },
      replace: true,
    });
  }

  function duplicate(slide: Slide) {
    duplicateSlide(slide.id);
    toast.success(`“${slide.name}” duplicated as a draft.`);
  }

  function drop(event: DragEvent, targetId: string) {
    event.preventDefault();
    if (dragging) {
      reorderSlides(dragging, targetId);
      toast.success("Slide order updated.");
    }
    setDragging(null);
    setDragOver(null);
  }

  function move(slide: Slide, direction: -1 | 1) {
    moveSlide(slide.id, direction);
    toast.success("Slide order updated.");
  }

  return (
    <div className="mx-auto max-w-[1540px]">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-primary">Homepage content</p>
          <h1 className="text-2xl font-bold tracking-tight">Top Slider Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Create, organize, and publish your storefront hero campaigns.</p>
        </div>
        <Button asChild size="lg" className="self-start sm:self-auto"><Link to="/slides/new"><Plus /> Add new slide</Link></Button>
      </div>

      {storageError ? <p className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">{storageError}</p> : null}

      <StatsCards counts={counts} selected={filter} onSelect={(status) => updateSearch({ status, page: 1 })} />

      <section className="mt-6 overflow-hidden rounded-xl border bg-card shadow-card">
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(event) => updateSearch({ q: event.target.value, page: 1 })} placeholder="Search by heading or tagline…" className="pl-9 pr-9" aria-label="Search slides" suppressHydrationWarning />
            {query ? <button type="button" onClick={() => updateSearch({ q: "", page: 1 })} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label="Clear search"><X className="size-4" /></button> : null}
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-muted p-1" aria-label="Filter slides by status">
            {(["all", "active", "inactive", "draft"] as const).map((status) => (
              <Button key={status} type="button" variant={filter === status ? "secondary" : "ghost"} size="sm" onClick={() => updateSearch({ status, page: 1 })} aria-pressed={filter === status} className="capitalize">
                {status === "all" ? "All slides" : status}
                <span className="ml-1 text-xs opacity-65">{status === "all" ? counts.total : counts[status]}</span>
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-b bg-muted/20 px-4 py-2.5 text-xs text-muted-foreground">
          <p>Drag rows to reorder. Changes save automatically.</p>
          <p>{filtered.length} {filtered.length === 1 ? "slide" : "slides"}</p>
        </div>

        {visible.length ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1050px] border-collapse text-left">
                <thead>
                  <tr className="border-b bg-muted/30 text-xs font-medium text-muted-foreground">
                    <th className="w-20 px-4 py-3">Order</th><th className="w-36 px-3 py-3">Preview</th><th className="min-w-44 px-3 py-3">Slide title</th><th className="min-w-36 px-3 py-3">Tagline</th><th className="w-28 px-3 py-3">Button 1</th><th className="w-28 px-3 py-3">Button 2</th><th className="w-32 px-3 py-3">Status</th><th className="w-32 px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((slide) => (
                    <tr
                      key={slide.id}
                      draggable
                      onDragStart={() => setDragging(slide.id)}
                      onDragEnd={() => { setDragging(null); setDragOver(null); }}
                      onDragOver={(event) => { event.preventDefault(); setDragOver(slide.id); }}
                      onDrop={(event) => drop(event, slide.id)}
                      className={dragOver === slide.id ? "border-b bg-accent/70" : "border-b transition-colors last:border-0 hover:bg-muted/20"}
                    >
                      <td className="px-4 py-3"><div className="flex items-center gap-2"><GripVertical className="size-4 cursor-grab text-muted-foreground" aria-label="Drag to reorder" /><span className="grid size-6 place-items-center rounded-md bg-muted text-xs font-semibold">{slide.position}</span></div></td>
                      <td className="px-3 py-3"><img src={slide.desktopImage} alt="" className="h-16 w-28 rounded-md border object-cover" loading="lazy" /></td>
                      <td className="px-3 py-3"><p className="line-clamp-2 text-sm font-semibold">{slide.heading}</p><p className="mt-1 truncate text-xs text-muted-foreground">{slide.name}</p></td>
                      <td className="px-3 py-3"><p className="line-clamp-2 text-xs text-muted-foreground">{slide.tagline || "—"}</p></td>
                      <td className="px-3 py-3 text-xs">{slide.buttons[0].enabled ? slide.buttons[0].text || "Untitled" : <span className="text-muted-foreground">Disabled</span>}</td>
                      <td className="px-3 py-3 text-xs">{slide.buttons[1].enabled ? slide.buttons[1].text || "Untitled" : <span className="text-muted-foreground">Disabled</span>}</td>
                      <td className="px-3 py-3"><StatusBadge status={slide.status} /><p className="mt-1.5 text-[11px] text-muted-foreground">{getScheduleLabel(slide)}</p></td>
                      <td className="px-4 py-3"><div className="flex items-center justify-end gap-0.5">
                        <Button type="button" variant="ghost" size="icon-sm" onClick={() => setPreview(slide)} aria-label={`Preview ${slide.name}`}><Eye /></Button>
                        <Button asChild variant="ghost" size="icon-sm"><Link to="/slides/$slideId" params={{ slideId: slide.id }} aria-label={`Edit ${slide.name}`}><Pencil /></Link></Button>
                        <DropdownMenu><DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon-sm" aria-label={`More actions for ${slide.name}`}><MoreHorizontal /></Button></DropdownMenuTrigger><DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => duplicate(slide)}><Copy /> Duplicate slide</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => updateStatus(slide.id, slide.status === "active" ? "inactive" : "active")}><Switch checked={slide.status === "active"} className="pointer-events-none scale-75" />{slide.status === "active" ? "Disable slide" : "Enable slide"}</DropdownMenuItem>
                          <DropdownMenuSeparator /><DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleting(slide)}><Trash2 /> Delete slide</DropdownMenuItem>
                        </DropdownMenuContent></DropdownMenu>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y md:hidden">
              {visible.map((slide) => (
                <article key={slide.id} className="p-4">
                  <div className="flex gap-3">
                    <img src={slide.desktopImage} alt="" className="h-20 w-28 shrink-0 rounded-lg border object-cover" loading="lazy" />
                    <div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><div><p className="text-xs text-muted-foreground">Position {slide.position}</p><h2 className="mt-1 text-sm font-semibold leading-snug">{slide.heading}</h2></div><StatusBadge status={slide.status} /></div><p className="mt-1 truncate text-xs text-muted-foreground">{slide.tagline || slide.name}</p></div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground"><Switch checked={slide.status === "active"} onCheckedChange={(checked) => updateStatus(slide.id, checked ? "active" : "inactive")} aria-label={`Enable ${slide.name}`} />{slide.status === "active" ? "Enabled" : "Disabled"}</div>
                    <div className="flex gap-1">
                      <Button type="button" variant="outline" size="icon-sm" disabled={slide.position === 1} onClick={() => move(slide, -1)} aria-label={`Move ${slide.name} up`}><ArrowUp /></Button>
                      <Button type="button" variant="outline" size="icon-sm" disabled={slide.position === slides.length} onClick={() => move(slide, 1)} aria-label={`Move ${slide.name} down`}><ArrowDown /></Button>
                      <Button type="button" variant="outline" size="icon-sm" onClick={() => setPreview(slide)} aria-label={`Preview ${slide.name}`}><Eye /></Button>
                      <Button asChild variant="outline" size="icon-sm"><Link to="/slides/$slideId" params={{ slideId: slide.id }} aria-label={`Edit ${slide.name}`}><Pencil /></Link></Button>
                      <Button type="button" variant="outline" size="icon-sm" onClick={() => duplicate(slide)} aria-label={`Duplicate ${slide.name}`}><Copy /></Button>
                      <Button type="button" variant="outline" size="icon-sm" className="text-destructive" onClick={() => setDeleting(slide)} aria-label={`Delete ${slide.name}`}><Trash2 /></Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="grid min-h-[320px] place-items-center px-4 py-12 text-center">
            <div><div className="mx-auto grid size-12 place-items-center rounded-xl bg-accent text-primary"><Images className="size-6" /></div><h2 className="mt-4 font-semibold">{slides.length ? "No slides match these filters" : "Create your first slide"}</h2><p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{slides.length ? "Try another search or clear the status filter." : "Add a campaign image, message, and call to action for your homepage."}</p><div className="mt-5">{slides.length ? <Button type="button" variant="outline" onClick={() => { void navigate({ to: "/", search: { page: 1 } }); }}>Clear filters</Button> : <Button asChild><Link to="/slides/new"><Plus /> Add new slide</Link></Button>}</div></div>
          </div>
        )}

        {filtered.length > PAGE_SIZE ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
            <p className="text-xs text-muted-foreground">Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</p>
            <div className="flex items-center gap-1"><Button type="button" variant="outline" size="sm" disabled={page === 1} onClick={() => updateSearch({ page: page - 1 })}><ChevronLeft /> Previous</Button><span className="px-3 text-xs font-medium">Page {page} of {totalPages}</span><Button type="button" variant="outline" size="sm" disabled={page === totalPages} onClick={() => updateSearch({ page: page + 1 })}>Next <ChevronRight /></Button></div>
          </div>
        ) : null}
      </section>

      <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-w-6xl p-4 sm:p-6"><DialogHeader><DialogTitle>{preview?.name}</DialogTitle><DialogDescription>Storefront preview · {preview ? getScheduleLabel(preview) : ""}</DialogDescription></DialogHeader>{preview ? <SlidePreview slide={preview} device="responsive" className="rounded-lg" /> : null}</DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete “{deleting?.name}”?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone. The slide and its locally uploaded images will be permanently removed from this browser.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { if (deleting) { deleteSlide(deleting.id); toast.success("Slide deleted."); setDeleting(null); } }}>Delete slide</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
