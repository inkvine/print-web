import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function BookCoverFallback({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="No cover image"
      className={cn(
        "flex size-full items-center justify-center text-muted-foreground",
        className,
      )}
    >
      <BookOpen className="size-8 max-h-[45%] max-w-[45%]" aria-hidden />
    </div>
  );
}
