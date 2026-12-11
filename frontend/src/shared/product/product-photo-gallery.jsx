import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize } from "lucide-react";
import Modal from "../../components/common/modal";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

function PhotoCarousel({ images, name, photoRef, onOpen, initialIndex = 0 }) {
  const [active, setActive] = useState(initialIndex);
  const trackRef = useRef(null);
  const dragRef = useRef(null);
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
      aria-label={`Galeri foto ${name}`}
      onKeyDown={onKeyDown}
      className={cn(
        "relative grid min-h-0 min-w-0 gap-2",
        fullscreen
          ? "flex-1 grid-rows-[minmax(0,1fr)]"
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
              <img
                ref={index === active ? photoRef : undefined}
                src={image.imageUri}
                alt={`${name}, foto ${index + 1}`}
                draggable={false}
                loading={index === initialIndex ? "eager" : "lazy"}
                className={cn(
                  "size-full select-none object-cover",
                  !fullscreen &&
                    "[transform-origin:var(--photo-zoom-origin,center)] [@media(hover:hover)]:group-hover/photo:scale-125 motion-safe:transition-transform motion-safe:duration-200",
                )}
              />
            ) : (
              <span className="grid size-full place-items-center bg-photo-surface px-4 text-center text-sm text-ink">
                Foto belum tersedia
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
                    aria-label={`Lihat foto ${index + 1} layar penuh`}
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
        {multiple ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className={cn(
                "absolute left-2 top-1/2 size-11 -translate-y-1/2 rounded-full aria-disabled:opacity-50",
                !fullscreen && "hidden tablet:inline-flex",
              )}
              aria-label="Foto sebelumnya"
              onClick={() => show(active - 1)}
              aria-disabled={active === 0}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className={cn(
                "absolute top-1/2 size-11 -translate-y-1/2 rounded-full aria-disabled:opacity-50",
                fullscreen
                  ? "right-20 tablet:right-28"
                  : "right-2 hidden tablet:inline-flex",
              )}
              aria-label="Foto berikutnya"
              onClick={() => show(active + 1)}
              aria-disabled={active === images.length - 1}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </>
        ) : null}
        {(multiple || !fullscreen) && (
          <span
            className={cn(
              "absolute bottom-4 left-4 rounded-full bg-paper px-3 py-2 text-xs font-semibold text-ink",
              fullscreen && "left-1/2 -translate-x-1/2",
            )}
          >
            {active + 1} / {images.length}
          </span>
        )}
        {!fullscreen && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="absolute bottom-4 right-4 size-11 rounded-full bg-paper"
            aria-label="Buka foto layar penuh"
            onClick={() => onOpen(active)}
          >
            <Maximize size={18} aria-hidden="true" />
          </Button>
        )}
      </div>
      {multiple ? (
        <div
          className={cn(
            fullscreen
              ? "absolute bottom-4 right-2 top-16 w-14 tablet:right-4 tablet:w-20"
              : "relative min-h-0 min-w-0",
          )}
        >
          <ul className="absolute inset-0 flex flex-col gap-2 overflow-y-auto p-0.5">
            {images.map((image, index) => (
              <li key={image.id} className="shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className={cn(
                    "aspect-square h-auto w-full overflow-hidden rounded-md border-control-line bg-paper p-0",
                    index === active && "border-2 border-primary",
                  )}
                  aria-label={`Tampilkan foto ${index + 1}`}
                  aria-current={index === active ? "true" : undefined}
                  onClick={() => show(index)}
                >
                  {image.imageUri && (
                    <img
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
          className="photo-dialog fixed inset-0 flex h-dvh max-h-none w-full max-w-none flex-col overflow-hidden rounded-none border-0 bg-paper p-0 sm:p-0 [&>header]:sr-only"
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
