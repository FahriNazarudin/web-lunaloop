import { useTranslation } from "react-i18next";
import { translateMessage } from "@/config/messages";
import { useRef } from "react";
import { useIsMobile } from "../../hooks/use-mobile";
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
import { Field, searchFocus } from "../ui/field";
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
  label: customLabel,
  disabled,
}) {
  const { t } = useTranslation();
  const label = customLabel ?? t("common.findProducts");
  return (
    <Field className="relative grid min-w-0 max-w-lg flex-[1_1_14rem]">
      <Search
        className="pointer-events-none absolute left-4 top-4 text-muted"
        size={16}
        aria-hidden="true"
      />
      <Input
        aria-label={label}
        placeholder={label}
        className={`${searchFocus} h-12 w-full rounded-full border-control-line bg-paper pl-10 text-sm shadow-none`}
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
  const { t } = useTranslation();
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
          aria-label={t("table.actionsFor", { label })}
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

export function TableDetailPagination({
  className,
  label,
  page,
  hasMore,
  disabled,
  onPageChange,
}) {
  const { t } = useTranslation();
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
      className={
        className ?? "border-t border-outline px-4 py-2 sm:justify-end"
      }
      aria-label={t("table.pagination", { label })}
    >
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            aria-label={t("table.previous")}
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
                aria-label={t("table.page", { page: pageNumber })}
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
            aria-label={t("table.next")}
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
  caption: customCaption,
  columns = [],
  columnDividers = true,
  framed = false,
  rows = [],
  rowKey = "id",
  loading = false,
  loadingText: customLoadingText,
  error,
  onRetry,
  emptyText: customEmptyText,
  emptyContent,
  pagination,
  view = "table",
  onViewChange,
  renderCard,
  showViewToggle = true,
  cardGridClassName,
  mobileCards = false,
  handleView,
  handleEdit,
  handleDelete,
  deleteAction,
}) {
  const { t } = useTranslation();
  const caption = customCaption ?? t("table.list");
  const loadingText = customLoadingText ?? t("table.loading");
  const emptyText = customEmptyText ?? t("table.empty");
  const mobile = useIsMobile();
  const showMobileCards = mobileCards && mobile;
  const hasActions = Boolean(handleView || handleEdit || handleDelete);
  const showCards = showMobileCards || (view === "card" && Boolean(renderCard));
  const canToggleView = Boolean(showViewToggle && renderCard && onViewChange);
  const hasControls = Boolean(searchProps || propsRight || canToggleView);
  const showStandaloneContent =
    !loading && !error && (rows.length ? showCards : Boolean(emptyContent));
  const Container = showStandaloneContent ? "div" : Card;
  const showPagination =
    pagination && (loading || pagination.page > 1 || rows.length > 0);
  const subcolumns = columns.flatMap((column) => column.columns ?? []);
  const grouped = subcolumns.length > 0;
  const bodyColumns = grouped
    ? columns.flatMap((column) => column.columns ?? [column])
    : columns;

  function actionsFor(row) {
    return [
      handleView && {
        key: "view",
        label: t("common.view"),
        icon: Eye,
        handler: handleView,
      },
      handleEdit && {
        key: "edit",
        label: t("common.edit"),
        icon: Pencil,
        handler: handleEdit,
      },
      handleDelete && {
        label: t("common.delete"),
        icon: Trash2,
        destructive: true,
        ...deleteAction?.(row),
        key: "delete",
        handler: handleDelete,
      },
    ].filter(Boolean);
  }

  return (
    <section>
      {(propsLeft || hasControls) && (
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          {propsLeft && (
            <div className="flex min-w-0 flex-wrap items-center gap-3">
              {propsLeft}
            </div>
          )}
          {hasControls && (
            <div className="flex min-w-0 flex-[1_1_18rem] items-center justify-end gap-2">
              {canToggleView && (
                <div
                  role="group"
                  aria-label={t("table.view")}
                  className="flex shrink-0 overflow-hidden rounded-xl border-2 border-primary bg-paper text-primary"
                >
                  <Button
                    type="button"
                    variant={showCards ? "ghost" : "default"}
                    size="icon"
                    className="size-11 rounded-none focus-visible:ring-2 focus-visible:ring-inset aria-pressed:focus-visible:ring-primary-foreground"
                    aria-label={t("table.tableView")}
                    aria-pressed={!showCards}
                    title={t("table.tableView")}
                    onClick={() => {
                      if (showCards) onViewChange("table");
                    }}
                  >
                    <TableProperties size={18} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant={showCards ? "default" : "ghost"}
                    size="icon"
                    className="size-11 rounded-none focus-visible:ring-2 focus-visible:ring-inset aria-pressed:focus-visible:ring-primary-foreground"
                    aria-label={t("table.cardView")}
                    aria-pressed={showCards}
                    title={t("table.cardView")}
                    onClick={() => {
                      if (!showCards) onViewChange("card");
                    }}
                  >
                    <LayoutGrid size={18} aria-hidden="true" />
                  </Button>
                </div>
              )}
              {searchProps && <TableDetailSearch {...searchProps} />}
              {propsRight}
            </div>
          )}
        </div>
      )}

      <Container
        className={
          showStandaloneContent
            ? "flex flex-col gap-4"
            : framed
              ? "overflow-hidden rounded-panel border border-outline bg-paper [&>:first-child]:border-t-0"
              : undefined
        }
      >
        {loading ? (
          <p className="border-t border-outline p-4" role="status">
            {loadingText}
          </p>
        ) : error ? (
          <div className="border-t border-outline p-4">
            <p className={statusClasses("error")} role="alert">
              {translateMessage(t, error)}
            </p>
            {onRetry && (
              <Button
                variant="outline"
                className="min-h-11"
                type="button"
                onClick={onRetry}
              >
                {t("common.retry")}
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
                {showMobileCards ? (
                  <Card className="overflow-hidden border border-outline bg-paper grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 rounded-panel p-4 shadow-none">
                    <dl className="grid min-w-0 gap-2 [overflow-wrap:anywhere] text-sm">
                      {bodyColumns.map(({ key, header, render, rowHeader }) => (
                        <div key={key}>
                          <dt className="sr-only">{header}</dt>
                          <dd
                            className={
                              rowHeader ? "font-semibold" : "text-muted"
                            }
                          >
                            {render ? render(row) : row[key]}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    {hasActions && (
                      <RowActions
                        row={row}
                        label={row.name ?? row[rowKey]}
                        actions={actionsFor(row)}
                      />
                    )}
                  </Card>
                ) : (
                  renderCard(row)
                )}
              </li>
            ))}
          </ul>
        ) : (
          <Table
            className={
              columnDividers
                ? "bg-paper [&_tr>*+*]:border-s [&_thead_tr+tr>th]:border-s [&_tr>*]:border-[color-mix(in_srgb,var(--line)_80%,var(--muted))]"
                : undefined
            }
          >
            <TableCaption className="sr-only">{caption}</TableCaption>
            {grouped && (
              <>
                {columns.map((column) => (
                  <colgroup
                    key={column.key}
                    span={column.columns?.length ?? 1}
                  />
                ))}
                {hasActions && <colgroup span={1} />}
              </>
            )}
            <TableHeader
              className={columnDividers ? "bg-surface" : "border-t bg-paper"}
            >
              <TableRow>
                {columns.map(({ key, header, columns: children }) => (
                  <TableHead
                    key={key}
                    scope={children ? "colgroup" : "col"}
                    colSpan={children?.length}
                    rowSpan={grouped && !children ? 2 : undefined}
                    className="text-center"
                  >
                    {header}
                  </TableHead>
                ))}
                {hasActions && (
                  <TableHead
                    scope="col"
                    rowSpan={grouped ? 2 : undefined}
                    className="text-center"
                  >
                    {t("table.actions")}
                  </TableHead>
                )}
              </TableRow>
              {grouped && (
                <TableRow>
                  {subcolumns.map(({ key, header }) => (
                    <TableHead
                      key={key}
                      scope="col"
                      className="whitespace-nowrap text-center"
                    >
                      {header}
                    </TableHead>
                  ))}
                </TableRow>
              )}
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row[rowKey]} className="last:border-0">
                  {bodyColumns.map(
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
                    <TableCell className="text-center">
                      <RowActions
                        row={row}
                        label={row.name ?? row[rowKey]}
                        actions={actionsFor(row)}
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
