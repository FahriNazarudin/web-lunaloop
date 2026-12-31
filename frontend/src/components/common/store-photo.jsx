// Lift shadows and midtones while keeping black and white fixed.
const gamma = { light: 0.9, medium: 0.76, strong: 0.61, extra: 0.51 };

export function PhotoFilters() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        {Object.entries(gamma).map(([level, exponent]) => (
          <filter key={level} id={`photo-${level}`} colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="gamma" exponent={exponent} />
              <feFuncG type="gamma" exponent={exponent} />
              <feFuncB type="gamma" exponent={exponent} />
            </feComponentTransfer>
          </filter>
        ))}
      </defs>
    </svg>
  );
}

const exposure = {
  "/images/pcc/net.webp": "extra",
  "/images/pcc/cafe.webp": "strong",
  "/images/pcc/zipper.webp": "strong",
  "/images/pcc/walk.webp": "medium",
  "/images/pcc/open-cover.webp": "medium",
  "/images/pcc/bench.webp": "medium",
  "/images/DQgsEZokh60.webp": "strong",
  "/images/DRcQAVCErev.webp": "medium",
  "/images/DRHFZdwkwH7.webp": "medium",
  "/images/DPTMxX3Emen.webp": "medium",
  "/images/DbkJ32UkdGe.webp": "medium",
  "/images/DPxedYdku89.webp": "medium",
  "/images/DgwlKt4zziq.webp": "medium",
};

export default function StorePhoto({ src, style, ...props }) {
  const level = exposure[src] ?? "light";
  return (
    <img
      src={src}
      style={{ filter: `url(#photo-${level})`, ...style }}
      {...props}
    />
  );
}
