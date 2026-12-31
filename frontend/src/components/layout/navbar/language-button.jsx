import { roundedControl, chevron, dropdown, menuItem } from "./styles";
import { useTranslation } from "react-i18next";
import { Check, ChevronDown } from "lucide-react";
import { useId } from "react";

const languages = [
  { code: "id", label: "Indonesia" },
  { code: "en", label: "English" },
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

export default function LanguageButton({ compact = false }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const label = t("nav.language");
  const id = useId();
  return (
    <>
      <button
        type="button"
        className={`${roundedControl} gap-1.5 px-2 tablet:gap-2.5 tablet:px-3 ${compact ? "max-[360px]:w-11" : ""}`}
        popoverTarget={id}
        aria-label={`${label} (${language.toUpperCase()})`}
      >
        <Flag code={language} />
        <span className={compact ? "contents max-[360px]:hidden" : "contents"}>
          {language.toUpperCase()}
          <ChevronDown aria-hidden="true" size={15} className={chevron} />
        </span>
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
