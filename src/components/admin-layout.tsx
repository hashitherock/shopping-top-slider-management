import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Eye, Images, LayoutDashboard, Menu, Settings2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navigation = [
  { to: "/dashboard" as const, label: "Dashboard", icon: LayoutDashboard },
  { to: "/" as const, label: "Top Slider Management", icon: Images },
  { to: "/preview" as const, label: "Homepage Slider Preview", icon: Eye },
  { to: "/settings" as const, label: "Global Slider Settings", icon: Settings2 },
];

function Brand() {
  return <div className="flex items-center gap-2.5"><div className="relative grid size-9 place-items-center rounded-lg bg-primary text-lg font-black text-primary-foreground">S<span className="absolute right-0 top-0 size-2 translate-x-1/4 -translate-y-1/4 rounded-full bg-brand-red" /></div><div><p className="text-lg font-black tracking-tight text-primary">SHOLOK</p><p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Shopping admin</p></div></div>;
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return <div className="flex h-full flex-col"><div className="border-b px-5 py-5"><Brand /></div><nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main navigation"><p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Workspace</p>{navigation.map((item) => {
    const active = item.to === "/" ? pathname === "/" || pathname.startsWith("/slides/") : pathname === item.to;
    return <Link key={item.to} to={item.to} onClick={onNavigate} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors", active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-muted")} aria-current={active ? "page" : undefined}><item.icon className={cn("size-[18px] shrink-0", active && "text-primary")} /><span className="leading-snug">{item.label}</span>{active ? <span className="ml-auto size-1.5 rounded-full bg-primary" /> : null}</Link>;
  })}</nav><div className="m-3 rounded-xl border bg-muted/45 p-4"><div className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" /><p className="text-xs font-semibold">Local demo workspace</p></div><p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">Your slides and images are saved only in this browser.</p><div className="mt-3 flex items-center gap-1.5 text-[11px] text-success-foreground"><span className="size-1.5 rounded-full bg-success" />Auto-save is on</div></div></div>;
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const pageName = pathname === "/dashboard" ? "Dashboard" : pathname === "/preview" ? "Homepage Slider Preview" : pathname === "/settings" ? "Global Slider Settings" : pathname === "/slides/new" ? "Add New Slide" : pathname.startsWith("/slides/") ? "Edit Slide" : "Top Slider Management";
  return <div className="min-h-screen bg-background"><aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r bg-sidebar lg:block"><SidebarContent /></aside><div className="min-h-screen lg:pl-[248px]"><header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-3 border-b bg-card/95 px-4 backdrop-blur-md sm:px-6 lg:px-8"><div className="flex min-w-0 items-center gap-3"><Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu /></Button><div className="min-w-0"><p className="hidden text-[11px] text-muted-foreground sm:block">SHOLOK <span className="mx-1.5">/</span> Homepage</p><p className="truncate text-sm font-semibold">{pageName}</p></div></div><div className="flex shrink-0 items-center gap-3"><div className="hidden text-right sm:block"><p className="text-xs font-semibold">Sholok Admin</p><p className="text-[11px] text-muted-foreground">Store manager</p></div><div className="grid size-9 place-items-center rounded-full bg-accent text-xs font-bold text-primary ring-2 ring-background">SA</div></div></header><main className="p-4 sm:p-6 lg:p-8">{children}</main></div><Sheet open={menuOpen} onOpenChange={setMenuOpen}><SheetContent side="left" className="w-[290px] p-0"><SheetHeader className="sr-only"><SheetTitle>Navigation</SheetTitle><SheetDescription>SHOLOK admin sections</SheetDescription></SheetHeader><SidebarContent onNavigate={() => setMenuOpen(false)} /></SheetContent></Sheet></div>;
}
