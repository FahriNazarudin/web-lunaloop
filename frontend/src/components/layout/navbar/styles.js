const control =
  "relative inline-flex min-h-11 shrink-0 items-center justify-center py-1 text-sm font-medium text-control-text tablet:leading-6";

export const navControl = `${control} underline-offset-[0.4em] [&:is(:hover,[aria-current=page],[data-active=true],:has(+:popover-open))]:text-ink [&:is(:hover,[aria-current=page],[data-active=true],:has(+:popover-open))]:underline`;
export const roundedControl = `${control} rounded-full border border-outline bg-[color-mix(in_srgb,var(--paper)_90%,transparent)] hover:bg-subtle aria-[current=page]:bg-subtle data-[active=true]:bg-subtle has-[+:popover-open]:bg-subtle`;
export const chevron =
  "transition-transform duration-control ease-motion [button:has(+:popover-open)_&]:rotate-180";

export const floatingBackground =
  "rounded-full bg-[color-mix(in_srgb,var(--tinted-surface)_55%,transparent)] backdrop-blur-md";

export const panel =
  "fixed m-0 rounded-2xl border border-outline bg-paper text-ink shadow-lg";
export const dropdown = `${panel} inset-auto top-[calc(var(--store-header-height)+0.25rem)] right-[var(--panel-right,max(var(--gutter),(100%-var(--content-width))/2))] w-max max-w-[calc(100%-2*var(--gutter))] p-1.5 supports-[position-area:bottom_span-left]:inset-auto supports-[position-area:bottom_span-left]:mt-2 [position-try-fallbacks:flip-inline]`;

export const menuItem =
  "flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-control-text hover:bg-subtle";
export const mobileLink = `${menuItem} aria-[current=page]:bg-subtle aria-[current=page]:underline underline-offset-4`;
