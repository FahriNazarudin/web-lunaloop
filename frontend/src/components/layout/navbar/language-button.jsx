import { Check, ChevronDown } from "lucide-react";

const languages = [
  { code: "id", label: "Indonesia" },
  { code: "en", label: "English" },
];

export default function LanguageButton({ language, label, onSelect }) {
  return (
    <>
      <button
        type="button"
        className="store-nav-control gap-1.5 tablet:gap-2.5"
        popoverTarget="nav-language"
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
        id="nav-language"
        className="store-nav-panel shop-theme min-w-40"
        popover="auto"
        aria-label={label}
      >
        {languages.map(({ code, label }) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={language === code}
            className="store-nav-item aria-pressed:bg-primary aria-pressed:text-on-primary"
            onClick={(event) => {
              onSelect(code);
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
