import { Link } from "react-router";
import { routes } from "../../utils/routes";
import SocialLinks from "./social-links";

export default function Footer() {
  return (
    <footer className="brand-footer  pb-4 pt-4 ">
      <div className="mx-auto px-4">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 grid justify-items-start gap-5 md:col-span-1">
            <img
              src="/images/lunaloop-wordmark.webp"
              alt="Lunaloop"
              width="190"
            />
            <SocialLinks compact />
          </div>
          {[
            ["Company", "About Us", routes.about],
            ["Customer Services", "Contact Us", routes.contact],
          ].map(([heading, label, url]) => (
            <nav key={heading} aria-label={heading}>
              <h2 className="mb-3 font-semibold">{heading}</h2>
              <Link className="text-muted hover:underline" to={url}>
                {label}
              </Link>
            </nav>
          ))}
        </div>
        <p className="mt-12 border-t border-black/15 pt-5 text-sm text-muted">
          © {new Date().getFullYear()} Lunaloop. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
