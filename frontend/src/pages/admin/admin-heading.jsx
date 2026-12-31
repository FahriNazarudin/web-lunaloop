import { useTranslation } from "react-i18next";
import { ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useMatches } from "react-router";
import { routes } from "../../utils/routes";

export default function AdminHeading() {
  const { t } = useTranslation();
  const { handle, pathname, params } = useMatches().at(-1);
  const child = params.id ? handle.detail : handle.child;
  const title = t(child ?? handle.title);
  const heading = useRef(null);
  const links = [];
  if (handle.to)
    links.push({ to: routes.admin.index, label: t("admin.dashboard") });
  if (child) links.push({ to: handle.to, label: t(handle.title) });

  useEffect(() => {
    if (child) heading.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname, child]);

  return (
    <>
      <title>{`${title} | LunaLoop Admin`}</title>
      <nav
        className="col-span-2 row-start-2 min-w-0 px-2 md:col-span-1 md:row-start-1 md:px-0"
        aria-label={t("common.breadcrumb")}
      >
        <ol className="flex min-h-11 flex-wrap items-center gap-x-1.5 text-sm sm:gap-x-2">
          {links.map((link) => (
            <li
              key={link.to}
              className={`flex items-center gap-1.5 sm:gap-2 ${child && link.to === routes.admin.index ? "max-mobile:hidden md:max-lg:hidden" : ""}`}
            >
              <Link
                to={link.to}
                className="inline-flex min-h-11 items-center text-muted underline-offset-4 hover:text-ink hover:underline"
              >
                {link.label}
              </Link>
              <ChevronRight
                size={14}
                strokeWidth={1.75}
                className="text-control-muted"
                aria-hidden="true"
              />
            </li>
          ))}
          <li>
            <h1
              ref={heading}
              tabIndex={-1}
              aria-current="page"
              className="text-sm font-semibold tracking-normal text-ink outline-none"
            >
              {title}
            </h1>
          </li>
        </ol>
      </nav>
    </>
  );
}
