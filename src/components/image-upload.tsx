import { useRef, useState, type DragEvent } from "react";
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  recommended: string;
  optional?: boolean;
  error?: string | undefined;
  mobile?: boolean;
}

export function ImageUpload({ id, label, value, onChange, recommended, optional, error, mobile }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function readFile(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Choose a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image is larger than 5 MB. Choose a smaller file for browser storage.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
        toast.success(`${label} updated.`);
      }
    };
    reader.onerror = () => toast.error("The image could not be read. Try another file.");
    reader.readAsDataURL(file);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    readFile(event.dataTransfer.files[0]);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        {optional ? <span className="text-xs text-muted-foreground">Optional</span> : null}
      </div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => {
          readFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {value ? (
        <div className={cn("overflow-hidden rounded-lg border bg-muted", mobile ? "mx-auto max-w-[240px]" : "") }>
          <div className={cn("relative", mobile ? "aspect-[4/5]" : "aspect-[16/5]")}>
            <img src={value} alt={`${label} preview`} className="size-full object-cover" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t bg-card px-3 py-2">
            <span className="truncate text-xs text-muted-foreground">Image ready</span>
            <div className="flex gap-1">
              <Button type="button" variant="ghost" size="sm" onClick={() => inputRef.current?.click()}>
                <RefreshCw /> Replace
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")} className="text-destructive hover:text-destructive">
                <Trash2 /> Remove
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            "flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed bg-muted/35 px-4 py-6 text-center transition-colors hover:border-primary hover:bg-accent/50",
            dragging && "border-primary bg-accent",
            error && "border-destructive",
          )}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") inputRef.current?.click();
          }}
          aria-label={`Upload ${label.toLowerCase()}`}
        >
          <div className="mb-3 grid size-10 place-items-center rounded-full bg-accent text-primary">
            {dragging ? <ImagePlus className="size-5" /> : <UploadCloud className="size-5" />}
          </div>
          <p className="text-sm font-medium">Drop an image here, or <span className="text-primary underline underline-offset-2">browse</span></p>
          <p className="mt-1 text-xs text-muted-foreground">JPG, PNG or WEBP · Max 5 MB</p>
        </div>
      )}
      <p className={cn("text-xs", error ? "font-medium text-destructive" : "text-muted-foreground")}>{error ?? recommended}</p>
    </div>
  );
}
