import { useTranslation } from "react-i18next";
import { ArrowDown } from "lucide-react";
import Button from "../components/common/button";
import { routes } from "../utils/routes";
import "./about.css";

const guide = [
  {
    title: "about.thermalTitle",
    copy: "about.thermal",
    image: "/images/DRHFZdwkwH7.webp",
    alt: "about.thermalAlt",
    color: "bg-paper",
  },
  {
    title: "about.lightTitle",
    copy: "about.light",
    image: "/images/DQgsEZokh60.webp",
    alt: "about.lightAlt",
    color: "bg-tinted-surface",
  },
  {
    title: "about.careTitle",
    copy: "about.care",
    image: "/images/DPTMxX3Emen.webp",
    alt: "about.careAlt",
    color: "bg-ink text-paper",
  },
];

export default function About() {
  const { t } = useTranslation();
  return (
    <article className="about-page">
      <header className="shop-container pb-8 pt-3 tablet:pb-12 tablet:pt-5">
        <div className="about-intro">
          <div>
            <p className="about-label">{t("about.label")}</p>
            <h1 className="text-balance">
              {t("about.headline")}{" "}
              <em className="text-primary">{t("about.emphasis")}</em>
            </h1>
          </div>
          <p className="about-lead text-muted">{t("about.intro")}</p>
        </div>
      </header>

      <div className="about-court">
        <img
          src="/images/lunaloop-tennis.webp"
          width={1586}
          height={992}
          alt={t("about.courtAlt")}
          fetchPriority="high"
          className="size-full object-cover"
        />
        <div className="shop-container absolute inset-x-0 bottom-5 tablet:bottom-10">
          <a className="shop-quiet-pill" href="#cerita">
            {t("about.storyLink")} <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
      </div>

      <section
        id="cerita"
        aria-labelledby="story-title"
        className="scroll-mt-[var(--store-header-height)] bg-paper"
      >
        <div className="shop-container about-section">
          <div className="about-heading">
            <p className="about-label">{t("about.story")}</p>
            <h2 id="story-title" className="shop-heading text-balance">
              {t("about.storyTitle")}
            </h2>
          </div>
          <div>
            <p className="about-lead">{t("about.storyIntro")}</p>
            <p className="mt-5 max-w-[64ch] leading-relaxed text-muted tablet:text-lg">
              {t("about.storyBody")}
            </p>
            <figure className="mt-8 tablet:mt-12">
              <img
                className="aspect-[3/2] w-full object-cover object-right"
                src="/images/lunaloop-hero.webp"
                alt={t("about.coversAlt")}
                width={1672}
                height={941}
                loading="lazy"
              />
              <figcaption className="mt-3 text-sm text-muted">
                {t("about.caption")}
              </figcaption>
            </figure>
            <p className="mt-8 border-t border-outline pt-8 text-balance text-2xl tracking-tight tablet:mt-12 tablet:pt-12 tablet:text-3xl">
              {t("about.storyEnd")}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-surface" aria-labelledby="guide-title">
        <div className="shop-container about-section">
          <div className="about-heading">
            <p className="about-label">{t("about.guide")}</p>
            <h2 className="shop-heading text-balance" id="guide-title">
              {t("about.guideTitle")}
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted">
              {t("about.guideIntro")}
            </p>
          </div>
          <ol className="flex min-w-0 flex-col gap-6">
            {guide.map(({ title, copy, image, alt, color }, index) => (
              <li key={title} className={`about-guide-item ${color}`}>
                <img
                  src={image}
                  alt={t(alt)}
                  loading="lazy"
                  className="aspect-[5/4] w-full object-cover sm:aspect-square sm:h-full"
                />
                <div className="self-center p-6 xl:p-10">
                  <span className="text-sm tabular-nums" aria-hidden="true">
                    0{index + 1} / 0{guide.length}
                  </span>
                  <h3 className="mt-4 text-2xl font-medium tracking-tight xl:text-3xl">
                    {t(title)}
                  </h3>
                  <p className="mt-3 leading-relaxed">{t(copy)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="about-closing bg-paper text-center">
        <div className="shop-container">
          <h2 className="shop-heading mx-auto max-w-[20ch] text-balance">
            {t("about.favorite")}
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button className="shop-pill" to={routes.product.index}>
              {t("common.viewCollection")}
            </Button>
            <Button className="shop-pill" variant="outline" to={routes.contact}>
              {t("common.contact")}
            </Button>
          </div>
        </div>
      </section>
    </article>
  );
}
