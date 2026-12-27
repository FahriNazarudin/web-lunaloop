import { inputStates } from "./field";
import { cn } from "../../lib/utils";

export function Textarea({ className, ...props }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        inputStates,
        "flex min-h-16 w-full resize-y rounded-md border border-input bg-paper px-3 py-2 text-base shadow-sm placeholder:text-control-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className,
      )}
      {...props}
    />
  );
}
