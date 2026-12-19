import { cn } from "@/lib/utils";
import type { SlideStatus } from "@/lib/slider";

export function StatusBadge({ status }: { status: SlideStatus }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize",
      status === "active" && "bg-success/10 text-success-foreground",
      status === "inactive" && "bg-warning/15 text-warning-foreground",
      status === "draft" && "bg-muted text-muted-foreground",
    )}>
      <span className={cn("size-1.5 rounded-full", status === "active" && "bg-success", status === "inactive" && "bg-warning", status === "draft" && "bg-muted-foreground")} />
      {status}
    </span>
  );
}
