import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import SocialLinks from "./social-links";
import { routes } from "../../utils/routes";

function FooterNavigation({ className }) {
  const { t } = useTranslation();
  return (
    <nav
      className={`flex flex-wrap items-center gap-6 text-sm font-semibold ${className ?? ""}`}
      aria-label={t("footer.links")}
    >
      <Link className="hover:underline" to={routes.about}>
        {t("nav.about")}
      </Link>
      <Link className="hover:underline" to={routes.contact}>
        {t("nav.contact")}
      </Link>
    </nav>
  );
}

export default function Footer() {
  const { t } = useTranslation();
  const copyright = t("footer.copyright", { year: new Date().getFullYear() });

  return (
    <footer className="border-t border-outline bg-tinted-surface py-6 tablet:py-9">
      <div className="shop-container flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-center text-sm text-muted tablet:justify-between">
        <div className="flex flex-col items-center gap-2 py-2 tablet:items-start tablet:text-left">
          <Link to={routes.home}>
            <img
              src="/images/wordmark-small.svg"
              alt="LunaLoop"
              width="143"
              height="20"
            />
          </Link>
          <p className="leading-snug">{copyright}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-6">
          <FooterNavigation className="hidden text-ink tablet:flex" />
          <SocialLinks />
        </div>
      </div>
    </footer>
  );
}
