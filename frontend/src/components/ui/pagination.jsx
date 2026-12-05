import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "./button";

export function Pagination({ className, ...props }) {
  return (
    <nav
      data-slot="pagination"
      className={cn("flex justify-center", className)}
      {...props}
    />
  );
}

export function PaginationContent(props) {
  return (
    <ul
      data-slot="pagination-content"
      className="flex flex-wrap items-center justify-center gap-1"
      {...props}
    />
  );
}

export function PaginationItem(props) {
  return <li data-slot="pagination-item" {...props} />;
}

export function PaginationLink({ isActive, size = "icon", ...props }) {
  return (
    <Button
      type="button"
      data-slot="pagination-link"
      aria-current={isActive ? "page" : undefined}
      variant={isActive ? "outline" : "ghost"}
      size={size}
      className=" cursor-pointer px-2 aria-[current=page]:cursor-default aria-disabled:pointer-events-none aria-disabled:opacity-50"
      {...props}
    />
  );
}

export function PaginationPrevious({ text, ...props }) {
  return (
    <PaginationLink size="default" aria-label={text} {...props}>
      <ChevronLeft className="size-4" aria-hidden="true" />
      <span className="hidden sm:inline">{text}</span>
    </PaginationLink>
  );
}

export function PaginationNext({ text, ...props }) {
  return (
    <PaginationLink size="default" aria-label={text} {...props}>
      <span className="hidden sm:inline">{text}</span>
      <ChevronRight className="size-4" aria-hidden="true" />
    </PaginationLink>
  );
}

export function PaginationEllipsis() {
  return (
    <span
      data-slot="pagination-ellipsis"
      className="flex size-11 items-center justify-center"
    >
      <Ellipsis className="size-4" aria-hidden="true" />
    </span>
  );
}
