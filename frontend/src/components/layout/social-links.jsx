import { Instagram } from "lucide-react";

function TikTok() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M16.6 1c.35 2.9 1.9 4.65 4.9 4.85V9.4a9 9 0 0 1-4.9-1.5v7.8a7.05 7.05 0 1 1-6.1-7v3.65a3.48 3.48 0 1 0 2.5 3.35V1z" />
    </svg>
  );
}

export default function SocialLinks({ compact = false }) {
  return (
    <div className={compact ? "flex gap-2" : "flex gap-2 md:flex-col"}>
      {[
        [
          "Instagram",
          "https://www.instagram.com/lunaloop_id/",
          <Instagram size={19} aria-hidden="true" />,
        ],
        ["TikTok", "https://www.tiktok.com/@lunaloop_id", <TikTok />],
      ].map(([label, href, icon]) => {
        const style =
          "inline-flex size-11 items-center justify-center border border-current/30 " +
          (compact ? "rounded-xl" : "rounded-full");
        return (
          <a
            className={style}
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (buka di tab baru)`}
          >
            {icon}
          </a>
        );
      })}
    </div>
  );
}
