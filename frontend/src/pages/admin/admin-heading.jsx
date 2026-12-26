import { useTranslation } from "react-i18next";
import { ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useLocation, useMatch } from "react-router";
import { routes } from "../../utils/routes";

export default function AdminHeading({ to, parent, title, children }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const dashboard = useMatch(routes.admin.index);
  const heading = useRef(null);
  const hasParent = Boolean(parent);
  const links = [];
  if (!dashboard)
    links.push({ to: routes.admin.index, label: t("admin.dashboard") });
  if (parent) links.push({ to, label: parent });

  useEffect(() => {
    if (!hasParent) return;
    heading.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname, hasParent]);

  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <title>{`${title} | LunaLoop Admin`}</title>
      <nav aria-label={t("common.breadcrumb")}>
        <ol className="flex min-h-11 flex-wrap items-center gap-x-1.5 text-sm sm:gap-x-2">
          {links.map((link) => (
            <li key={link.to} className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to={link.to}
                className="inline-flex min-h-11 items-center text-slate-600 underline-offset-4 hover:text-ink hover:underline"
              >
                {link.label}
              </Link>
              <ChevronRight
                size={14}
                strokeWidth={1.75}
                className="text-slate-400"
                aria-hidden="true"
              />
            </li>
          ))}
          <li>
            <h1
              ref={heading}
              tabIndex={-1}
              aria-current="page"
              className="text-sm font-medium tracking-normal text-neutral-800 outline-none"
            >
              {title}
            </h1>
          </li>
        </ol>
      </nav>
      {children}
    </header>
  );
}
