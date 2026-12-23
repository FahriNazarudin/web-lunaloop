import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

export function NativeSelect({ className, ...props }) {
  return (
    <div className="relative min-w-0">
      <select
        data-slot="native-select"
        className={cn(
          "ui-input min-h-11 w-full appearance-none rounded-md border border-input bg-paper py-2 pe-9 ps-3 text-base shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
      <ChevronDown
        className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-control-muted"
        aria-hidden="true"
      />
    </div>
  );
}

export function NativeSelectOption(props) {
  return <option data-slot="native-select-option" {...props} />;
}
