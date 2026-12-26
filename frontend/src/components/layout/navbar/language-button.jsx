import { useTranslation } from "react-i18next";
import { Check, ChevronDown } from "lucide-react";
import { useId } from "react";

const languages = [
  { code: "id", label: "Indonesia", shortLabel: "ID" },
  { code: "en", label: "English", shortLabel: "ENG" },
];

export default function LanguageButton({ inline = false }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const label = t("nav.language");
  const id = useId();
  if (inline) {
    return (
      <div
        className="inline-flex min-h-11 gap-0.5 rounded-full border border-outline p-0.5"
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
            className="inline-flex w-12 items-center justify-center rounded-full text-xs font-medium text-control-muted aria-pressed:bg-primary aria-pressed:text-on-primary"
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
        className="store-nav-control  tablet:gap-2.5"
        popoverTarget={id}
        aria-label={`${label} (${language.toUpperCase()})`}
      >
        <span
          aria-hidden="true"
          className={`store-nav-flag store-nav-flag--${language} store-nav-language-flag`}
        />
        {language.toUpperCase()}
        <ChevronDown
          aria-hidden="true"
          size={15}
          className="store-nav-chevron hidden compact:block"
        />
      </button>
      <div
        id={id}
        className="store-nav-panel store-nav-language-panel shop-theme min-w-40"
        popover="auto"
        aria-label={label}
      >
        {languages.map(({ code, label }) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={language === code}
            className="store-nav-item"
            onClick={(event) => {
              i18n.changeLanguage(code);
              event.currentTarget.parentElement.hidePopover();
            }}
          >
            <span
              aria-hidden="true"
              className={`store-nav-flag store-nav-flag--${code}`}
            />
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
