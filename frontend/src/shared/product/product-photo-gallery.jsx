import StorePhoto from "../../components/common/store-photo";
import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize } from "lucide-react";
import Modal from "../../components/common/modal";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

function PhotoCarousel({ images, name, photoRef, onOpen, initialIndex = 0 }) {
  const { t } = useTranslation();
  const [active, setActive] = useState(initialIndex);
  const trackRef = useRef(null);
  const dragRef = useRef(null);
  const activeThumbnailRef = useRef(null);
  const multiple = images.length > 1;
  const fullscreen = !onOpen;

  useEffect(() => {
    if (!initialIndex) return;
    const frame = requestAnimationFrame(() => {
      const track = trackRef.current;
      if (track) track.scrollLeft = track.clientWidth * initialIndex;
    });
    return () => cancelAnimationFrame(frame);
  }, [initialIndex]);

  useEffect(() => {
    if (!fullscreen || !multiple) return;
    const frame = requestAnimationFrame(() => {
      activeThumbnailRef.current?.scrollIntoView({
        block: "nearest",
        inline: "nearest",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [active, fullscreen, multiple]);

  function show(index) {
    const track = trackRef.current;
    const next = Math.max(0, Math.min(index, images.length - 1));
    track.scrollLeft = track.clientWidth * next;
    setActive(next);
  }

  function onKeyDown(event) {
    if (!multiple || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    show(active + (event.key === "ArrowLeft" ? -1 : 1));
  }

  function startDrag(event) {
    if (multiple && event.pointerType === "mouse" && event.button === 0) {
      dragRef.current = { x: event.clientX, index: active, moved: false };
    }
  }

  function drag(event) {
    const start = dragRef.current;
    if (!start) return;
    const offset = event.clientX - start.x;
    const track = event.currentTarget;
    if (!start.moved) {
      if (Math.abs(offset) < 6) return;
      track.setPointerCapture(event.pointerId);
      track.style.scrollSnapType = "none";
      start.moved = true;
    }
    track.scrollLeft = start.index * track.clientWidth - offset;
  }

  function endDrag(event) {
    const start = dragRef.current;
    dragRef.current = null;
    if (!start?.moved) return;
    const track = event.currentTarget;
    const offset = start.x - event.clientX;
    track.style.scrollSnapType = "";
    show(Math.abs(offset) > 30 ? start.index + Math.sign(offset) : start.index);
  }

  return (
    <div
      role="region"
      aria-label={t("gallery.label", { name })}
      onKeyDown={onKeyDown}
      className={cn(
        "relative grid min-h-0 min-w-0 gap-2",
        fullscreen
          ? "flex-1 grid-rows-[minmax(0,1fr)_auto] gap-0"
          : multiple &&
              "grid-cols-[minmax(0,1fr)_3.5rem] tablet:grid-cols-[minmax(0,1fr)_4.5rem]",
      )}
    >
      <div
        className={cn(
          "relative min-h-0 min-w-0 overflow-hidden",
          !fullscreen && "aspect-[3/4] rounded-panel tablet:aspect-square",
        )}
      >
        <div
          ref={trackRef}
          className="flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onPointerDown={startDrag}
          onPointerMove={drag}
          onPointerUp={endDrag}
          onPointerLeave={() => {
            if (!dragRef.current?.moved) dragRef.current = null;
          }}
          onPointerCancel={endDrag}
          onScroll={({ currentTarget: track }) => {
            if (track.clientWidth) {
              const index = Math.round(track.scrollLeft / track.clientWidth);
              setActive(Math.max(0, Math.min(index, images.length - 1)));
            }
          }}
        >
          {images.map((image, index) => {
            const photo = image.imageUri ? (
              <StorePhoto
                ref={index === active ? photoRef : undefined}
                src={image.imageUri}
                alt={t("gallery.alt", { name, number: index + 1 })}
                draggable={false}
                loading={index === initialIndex ? "eager" : "lazy"}
                className={cn(
                  "size-full select-none",
                  fullscreen
                    ? "object-contain"
                    : "object-cover [transform-origin:var(--photo-zoom-origin,center)] [@media(hover:hover)]:group-hover/photo:scale-125 motion-safe:transition-transform motion-safe:duration-200",
                )}
              />
            ) : (
              <span className="grid size-full place-items-center bg-photo-surface px-4 text-center text-sm text-ink">
                {t("gallery.empty")}
              </span>
            );
            return (
              <div
                key={image.id}
                className="h-full w-full shrink-0 snap-center"
              >
                {fullscreen ? (
                  photo
                ) : (
                  <button
                    type="button"
                    className="group/photo size-full cursor-zoom-in overflow-hidden focus-visible:outline focus-visible:-outline-offset-4"
                    aria-label={t("gallery.full", { number: index + 1 })}
                    tabIndex={index === active ? 0 : -1}
                    onPointerMove={(event) => {
                      if (event.pointerType !== "mouse") return;
                      const frame = event.currentTarget;
                      const { left, top } = frame.getBoundingClientRect();
                      frame.style.setProperty(
                        "--photo-zoom-origin",
                        `${event.clientX - left}px ${event.clientY - top}px`,
                      );
                    }}
                    onClick={() => onOpen(index)}
                  >
                    {photo}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {multiple && !fullscreen ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="absolute left-2 top-1/2 hidden size-11 -translate-y-1/2 rounded-full aria-disabled:opacity-50 tablet:inline-flex"
              aria-label={t("gallery.previous")}
              onClick={() => show(active - 1)}
              aria-disabled={active === 0}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="absolute right-2 top-1/2 hidden size-11 -translate-y-1/2 rounded-full aria-disabled:opacity-50 tablet:inline-flex"
              aria-label={t("gallery.next")}
              onClick={() => show(active + 1)}
              aria-disabled={active === images.length - 1}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </>
        ) : null}
        {!fullscreen && (
          <>
            <span className="absolute bottom-4 left-4 rounded-full bg-paper px-3 py-2 text-xs font-semibold text-ink">
              {active + 1} / {images.length}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="absolute bottom-4 right-4 size-11 rounded-full bg-paper"
              aria-label={t("gallery.open")}
              onClick={() => onOpen(active)}
            >
              <Maximize size={18} aria-hidden="true" />
            </Button>
          </>
        )}
      </div>
      {multiple ? (
        <div
          className={cn(
            "min-h-0 min-w-0",
            fullscreen
              ? "overflow-x-auto border-t border-outline overscroll-x-contain"
              : "relative",
          )}
        >
          <ul
            aria-label={t("gallery.choose")}
            className={cn(
              "flex gap-2",
              fullscreen
                ? "w-max min-w-full justify-center px-3 py-2"
                : "absolute inset-0 flex-col overflow-y-auto p-0.5",
            )}
          >
            {images.map((image, index) => (
              <li key={image.id} className="shrink-0">
                <Button
                  ref={
                    fullscreen && index === active
                      ? activeThumbnailRef
                      : undefined
                  }
                  type="button"
                  variant="outline"
                  size="icon"
                  className={cn(
                    "overflow-hidden rounded-md border-control-line bg-paper p-0",
                    fullscreen
                      ? "size-14 tablet:size-[4.5rem]"
                      : "aspect-square h-auto w-full",
                    index === active && "border-2 border-control-line",
                  )}
                  aria-label={t("gallery.show", { number: index + 1 })}
                  aria-current={index === active ? "true" : undefined}
                  onClick={() => show(index)}
                >
                  {image.imageUri && (
                    <StorePhoto
                      src={image.imageUri}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  )}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export default function ProductPhotoGallery({ product, photoRef }) {
  const [zoomIndex, setZoomIndex] = useState(null);
  const images = product.images?.length
    ? product.images
    : [{ id: product.id, imageUri: product.imageUri }];

  return (
    <>
      <PhotoCarousel
        images={images}
        name={product.name}
        photoRef={photoRef}
        onOpen={setZoomIndex}
      />
      {zoomIndex !== null ? (
        <Modal
          title={product.name}
          className="[&>button:last-child]:rounded-full [&>button:last-child]:bg-paper [&>button:last-child]:text-control-text fixed inset-0 flex h-dvh max-h-none w-full max-w-none flex-col overflow-hidden rounded-none border-0 bg-paper p-0 sm:p-0 [&>header]:sr-only"
          onDismiss={() => setZoomIndex(null)}
        >
          <PhotoCarousel
            images={images}
            name={product.name}
            initialIndex={zoomIndex}
          />
        </Modal>
      ) : null}
    </>
  );
}
