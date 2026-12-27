import { adminControl, chevron, dropdown, menuItem } from "./styles";
import { useTranslation } from "react-i18next";
import { Check, ChevronDown } from "lucide-react";
import { useId } from "react";

const languages = [
  { code: "id", label: "Indonesia", shortLabel: "ID" },
  { code: "en", label: "English", shortLabel: "ENG" },
];

function Flag({ code }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 18 18"
      className="size-[1.125rem] flex-none rounded-full border border-outline"
    >
      {code === "id" ? (
        <>
          <path fill="#fff" d="M0 0h18v18H0z" />
          <path fill="#d3212e" d="M0 0h18v9H0z" />
        </>
      ) : (
        <>
          <path fill="#012169" d="M0 0h18v18H0z" />
          <path stroke="white" strokeWidth="3.5" d="M0 0l18 18M0 18L18 0" />
          <path stroke="white" strokeWidth="6" d="M0 9h18M9 0v18" />
          <path stroke="#c8102e" strokeWidth="3" d="M0 9h18M9 0v18" />
        </>
      )}
    </svg>
  );
}

export default function LanguageButton({ inline = false, floating = false }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const label = t("nav.language");
  const id = useId();
  if (inline) {
    return (
      <div
        className={`inline-flex min-h-11 gap-0.5 p-0.5 ${floating ? "rounded-full border border-outline bg-[color-mix(in_srgb,var(--paper)_90%,transparent)]" : ""}`}
        role="group"
        aria-label={label}
      >
        {languages.map(({ code, label: name, shortLabel }) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-label={name}
            aria-pressed={language === code}
            className={`inline-flex w-12 items-center justify-center text-xs font-medium text-control-muted aria-pressed:bg-primary aria-pressed:text-on-primary ${floating ? "rounded-full" : "underline-offset-[0.4em] hover:text-ink hover:underline aria-pressed:underline"}`}
            onClick={() => i18n.changeLanguage(code)}
          >
            {shortLabel}
          </button>
        ))}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        className={`${adminControl} px-2 tablet:gap-2.5 tablet:px-3`}
        popoverTarget={id}
        aria-label={`${label} (${language.toUpperCase()})`}
      >
        <Flag code={language} />
        {language.toUpperCase()}
        <ChevronDown aria-hidden="true" size={15} className={chevron} />
      </button>
      <div
        id={id}
        className={`${dropdown} min-w-40 [position-area:bottom_span-right]`}
        popover="auto"
        aria-label={label}
      >
        {languages.map(({ code, label }) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={language === code}
            className={`${menuItem} aria-pressed:bg-primary aria-pressed:text-on-primary`}
            onClick={(event) => {
              i18n.changeLanguage(code);
              event.currentTarget.parentElement.hidePopover();
            }}
          >
            <Flag code={code} />
            {label}
            {language === code && (
              <Check aria-hidden="true" size={16} className="ml-auto" />
            )}
          </button>
        ))}
      </div>
    </>
  );
}
