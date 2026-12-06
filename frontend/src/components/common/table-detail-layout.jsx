import { useId, useRef } from "react";
import {
  EllipsisVertical,
  Eye,
  LayoutGrid,
  Pencil,
  Search,
  TableProperties,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { statusClasses } from "./status";

function TableDetailSearch({
  value = "",
  onChange,
  label = "Cari produk",
  disabled,
}) {
  const id = useId();

  return (
    <Field
      className={cn(
        "grid col-span-4 group relative w-[250px] min-w-0 border rounded-xl",
        !value && "max-w-11 focus-within:max-w-none",
      )}
    >
      {!value && (
        <Search
          className="pointer-events-none absolute inset-0 m-auto text-muted group-focus-within:invisible"
          size={19}
          aria-hidden="true"
        />
      )}
      <FieldLabel className="sr-only" htmlFor={id}>
        {label}
      </FieldLabel>
      <Input
        id={id}
        className="h-11 min-w-0 rounded-none border-0  border-transparent shadow-none transition-none focus:border-b-primary focus:outline-none focus-visible:ring-0 md:text-base"
        type="search"
        maxLength={120}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

function RowActions({ row, label, actions }) {
  const trigger = useRef(null);
  const selectedAction = useRef(null);

  function runSelectedAction(event) {
    const handler = selectedAction.current;
    if (!handler) return;

    selectedAction.current = null;
    event.preventDefault();
    trigger.current?.focus();
    handler(row);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          ref={trigger}
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          aria-label={`Aksi untuk ${label}`}
        >
          <EllipsisVertical size={18} aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onCloseAutoFocus={runSelectedAction}>
        {actions.map(({ key, label, icon: Icon, handler, destructive }) => (
          <DropdownMenuItem
            key={key}
            className={cn(
              destructive && "text-error-text focus:bg-error-surface",
            )}
            onSelect={() => {
              selectedAction.current = handler;
            }}
          >
            <Icon size={17} aria-hidden="true" />
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TableDetailPagination({
  label,
  page,
  hasMore,
  disabled,
  onPageChange,
}) {
  const pages = [];
  if (page > 2) pages.push(1);
  if (page > 3) pages.push("ellipsis");
  if (page > 1) pages.push(page - 1);
  pages.push(page);
  if (hasMore) pages.push(page + 1);

  function goToPage(nextPage) {
    if (disabled || nextPage === page || nextPage < 1) return;
    if (nextPage > page && !hasMore) return;
    onPageChange(nextPage);
  }

  return (
    <Pagination
      className="border-t border-outline px-4 py-2 sm:justify-end"
      aria-label={`Halaman ${label}`}
    >
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            aria-label="Halaman sebelumnya"
            aria-disabled={disabled || page === 1}
            onClick={() => goToPage(page - 1)}
          />
        </PaginationItem>
        {pages.map((pageNumber) =>
          pageNumber === "ellipsis" ? (
            <PaginationItem
              key={pageNumber}
              className="hidden mobile:block"
              aria-hidden="true"
            >
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem
              key={pageNumber}
              className={
                pageNumber === 1 && page > 2 ? "hidden mobile:block" : undefined
              }
            >
              <PaginationLink
                aria-label={`Halaman ${pageNumber}`}
                aria-disabled={disabled && pageNumber !== page}
                isActive={pageNumber === page}
                onClick={() => goToPage(pageNumber)}
              >
                {pageNumber}
              </PaginationLink>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <PaginationNext
            aria-label="Halaman selanjutnya"
            aria-disabled={disabled || !hasMore}
            onClick={() => goToPage(page + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export default function TableDetailLayout({
  propsLeft,
  propsRight,
  searchProps,
  caption = "Daftar data",
  columns,
  rows = [],
  rowKey = "id",
  loading = false,
  loadingText = "Memuat data…",
  error,
  onRetry,
  emptyText = "Belum ada data.",
  emptyContent,
  pagination,
  view = "table",
  onViewChange,
  renderCard,
  showViewToggle = true,
  cardGridClassName,
  handleView,
  handleEdit,
  handleDelete,
  deleteAction,
}) {
  const rightContent =
    propsRight === undefined && searchProps ? (
      <TableDetailSearch {...searchProps} />
    ) : (
      propsRight
    );
  const hasActions = Boolean(handleView || handleEdit || handleDelete);
  const showCards = view === "card" && Boolean(renderCard);
  const canToggleView = Boolean(showViewToggle && renderCard && onViewChange);
  const showStandaloneContent =
    !loading && !error && (rows.length ? showCards : Boolean(emptyContent));
  const Container = showStandaloneContent ? "div" : Card;
  const showPagination =
    pagination && (loading || pagination.page > 1 || rows.length > 0);

  return (
    <section>
      {(propsLeft || rightContent || canToggleView) && (
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          {propsLeft && (
            <div className="flex min-w-0 flex-wrap items-center gap-3">
              {propsLeft}
            </div>
          )}
          {(rightContent || canToggleView) && (
            <div className="ms-auto flex min-w-0 max-w-full items-center justify-end gap-2">
              {canToggleView && (
                <div
                  role="group"
                  aria-label="Tampilan"
                  className="flex shrink-0 gap-1"
                >
                  <Button
                    type="button"
                    variant={showCards ? "outline" : "default"}
                    size="icon"
                    className="size-11"
                    aria-label="Tampilan tabel"
                    aria-pressed={!showCards}
                    title="Tampilan tabel"
                    onClick={() => {
                      if (showCards) onViewChange("table");
                    }}
                  >
                    <TableProperties aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant={showCards ? "default" : "outline"}
                    size="icon"
                    className="size-11"
                    aria-label="Tampilan kartu"
                    aria-pressed={showCards}
                    title="Tampilan kartu"
                    onClick={() => {
                      if (!showCards) onViewChange("card");
                    }}
                  >
                    <LayoutGrid aria-hidden="true" />
                  </Button>
                </div>
              )}
              {rightContent}
            </div>
          )}
        </div>
      )}

      <Container
        className={Container === "div" ? "flex flex-col gap-4" : undefined}
      >
        {loading ? (
          <p className="border-t border-outline p-4" role="status">
            {loadingText}
          </p>
        ) : error ? (
          <div className="border-t border-outline p-4">
            <p className={statusClasses("error")} role="alert">
              {error}
            </p>
            {onRetry && (
              <Button
                variant="outline"
                className="min-h-11"
                type="button"
                onClick={onRetry}
              >
                Coba lagi
              </Button>
            )}
          </div>
        ) : rows.length === 0 ? (
          (emptyContent ?? (
            <p className="border-t border-outline p-4">{emptyText}</p>
          ))
        ) : showCards ? (
          <ul
            className={cn("grid gap-4 lg:grid-cols-2", cardGridClassName)}
            aria-label={caption}
          >
            {rows.map((row) => (
              <li key={row[rowKey]} className="min-w-0">
                {renderCard(row)}
              </li>
            ))}
          </ul>
        ) : (
          <Table>
            <TableCaption className="sr-only">{caption}</TableCaption>
            <TableHeader className="border-t bg-paper">
              <TableRow>
                {columns.map(({ key, header }, index) => (
                  <TableHead
                    key={key}
                    scope="col"
                    className={cn(index === 0 && "ps-4")}
                  >
                    {header}
                  </TableHead>
                ))}
                {hasActions && (
                  <TableHead scope="col" className="pe-4 text-right">
                    Aksi
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row[rowKey]} className="last:border-0">
                  {columns.map(
                    ({ key, render, rowHeader, cellClassName }, index) => {
                      const Cell = rowHeader ? TableHead : TableCell;
                      return (
                        <Cell
                          key={key}
                          scope={rowHeader ? "row" : undefined}
                          className={cn(
                            index === 0 && "ps-4",
                            rowHeader && "py-2 font-semibold text-ink",
                            cellClassName,
                          )}
                        >
                          {render ? render(row) : row[key]}
                        </Cell>
                      );
                    },
                  )}
                  {hasActions && (
                    <TableCell className="py-2 pe-4 text-right">
                      <RowActions
                        row={row}
                        label={row.name ?? row[rowKey]}
                        actions={[
                          handleView && {
                            key: "view",
                            label: "Lihat",
                            icon: Eye,
                            handler: handleView,
                          },
                          handleEdit && {
                            key: "edit",
                            label: "Ubah",
                            icon: Pencil,
                            handler: handleEdit,
                          },
                          handleDelete && {
                            label: "Hapus",
                            icon: Trash2,
                            destructive: true,
                            ...deleteAction?.(row),
                            key: "delete",
                            handler: handleDelete,
                          },
                        ].filter(Boolean)}
                      />
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {showPagination && (
          <TableDetailPagination
            {...pagination}
            label={caption}
            disabled={loading || pagination.disabled}
          />
        )}
      </Container>
    </section>
  );
}
