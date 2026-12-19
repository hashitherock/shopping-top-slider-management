import { CheckCircle2, CirclePause, FilePenLine, Images } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SlideStatus } from "@/lib/slider";

interface StatsCardsProps {
  counts: { total: number; active: number; inactive: number; draft: number };
  onSelect?: (status: "all" | SlideStatus) => void;
  selected?: "all" | SlideStatus;
}

export function StatsCards({ counts, onSelect, selected }: StatsCardsProps) {
  const cards = [
    { key: "total" as const, label: "Total slides", value: counts.total, icon: Images, filter: "all" as const, color: "bg-accent text-primary" },
    { key: "active" as const, label: "Active slides", value: counts.active, icon: CheckCircle2, filter: "active" as const, color: "bg-success/10 text-success-foreground" },
    { key: "inactive" as const, label: "Inactive slides", value: counts.inactive, icon: CirclePause, filter: "inactive" as const, color: "bg-warning/15 text-warning-foreground" },
    { key: "draft" as const, label: "Draft slides", value: counts.draft, icon: FilePenLine, filter: "draft" as const, color: "bg-muted text-muted-foreground" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {cards.map((card) => {
        const content = (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className={cn("grid size-10 place-items-center rounded-lg", card.color)}><card.icon className="size-5" /></div>
              <span className="text-2xl font-bold tracking-tight sm:text-3xl">{card.value}</span>
            </div>
            <p className="mt-4 text-xs font-medium text-muted-foreground sm:text-sm">{card.label}</p>
          </>
        );
        return onSelect ? (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelect(card.filter)}
            className={cn("rounded-xl border bg-card p-4 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/30 sm:p-5", selected === card.filter && "border-primary ring-2 ring-primary/10")}
            aria-pressed={selected === card.filter}
          >
            {content}
          </button>
        ) : <div key={card.key} className="rounded-xl border bg-card p-4 shadow-card sm:p-5">{content}</div>;
      })}
    </div>
  );
}
