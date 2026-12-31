import StorePhoto from "../components/common/store-photo";
import { useTranslation } from "react-i18next";
import { ArrowDown } from "lucide-react";
import Button from "../components/common/button";
import { routes } from "../utils/routes";

const section =
  "container grid grid-cols-1 gap-8 py-[clamp(3rem,7vw,7rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-[clamp(3rem,6vw,6rem)]";
const label =
  "mb-4 text-xs font-semibold leading-normal uppercase tracking-[0.12em] text-primary";
const lead =
  "max-w-[56ch] text-[clamp(1.0625rem,1.5vw,1.375rem)] leading-[1.55] tracking-[-0.015em]";
const sticky =
  "lg:motion-safe:[@media(min-height:680px)]:sticky lg:motion-safe:[@media(min-height:680px)]:top-[var(--sticky-top)] lg:motion-safe:[@media(min-height:680px)]:even:top-[calc(var(--sticky-top)+1.25rem)] lg:motion-safe:[@media(min-height:680px)]:last:top-[calc(var(--sticky-top)+2.5rem)]";

const guide = [
  {
    title: "about.thermalTitle",
    copy: "about.thermal",
    image: "/images/pcc/open-cover.webp",
    alt: "about.thermalAlt",
    color: "bg-paper",
  },
  {
    title: "about.lightTitle",
    copy: "about.light",
    image: "/images/pcc/walk.webp",
    alt: "about.lightAlt",
    color: "bg-tinted-surface",
  },
  {
    title: "about.careTitle",
    copy: "about.care",
    image: "/images/pcc/zipper.webp",
    alt: "about.careAlt",
    color: "bg-ink text-paper",
  },
];

export default function About() {
  const { t } = useTranslation();
  return (
    <article className="[--sticky-top:calc(var(--store-header-height)+2rem)]">
      <header className="container pb-8 pt-3 tablet:pb-12 tablet:pt-5">
        <div className="mt-[clamp(1.5rem,3vw,3rem)] grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_min(36vw,30rem)] lg:gap-[6vw]">
          <div>
            <p className={label}>{t("about.label")}</p>
            <h1 className="max-w-[18ch] text-balance text-[clamp(2.375rem,5.3vw,4.75rem)] !leading-[1.04] !tracking-[-0.055em]">
              {t("about.headline")}{" "}
              <em className="text-primary">{t("about.emphasis")}</em>
            </h1>
          </div>
          <p className={`${lead} text-muted`}>{t("about.intro")}</p>
        </div>
      </header>

      <div className="relative h-[clamp(23rem,52vw,45rem)] bg-photo-surface lg:motion-safe:[@media(min-height:680px)]:supports-[animation-timeline:view()]:animate-reveal ![animation-timeline:view()] ![animation-range:cover_10%_cover_50%]">
        <StorePhoto
          src="/images/pcc/bench.webp"
          width={1440}
          height={1440}
          alt={t("about.courtAlt")}
          fetchPriority="high"
          className="size-full object-cover object-[center_35%]"
        />
        <div className="container absolute inset-x-0 bottom-5 tablet:bottom-10">
          <a
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-outline bg-paper px-4 py-2 text-sm font-semibold leading-normal text-control-text hover:bg-tinted-surface"
            href="#cerita"
          >
            {t("about.storyLink")} <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
      </div>

      <section
        id="cerita"
        aria-labelledby="story-title"
        className="scroll-mt-header bg-paper"
      >
        <div className={section}>
          <div className="lg:sticky lg:top-[var(--sticky-top)] lg:self-start">
            <p className={label}>{t("about.story")}</p>
            <h2
              id="story-title"
              className="text-heading text-primary text-balance"
            >
              {t("about.storyTitle")}
            </h2>
          </div>
          <div>
            <p className={lead}>{t("about.storyIntro")}</p>
            <p className="mt-5 max-w-[64ch] leading-relaxed text-muted tablet:text-lg">
              {t("about.storyBody")}
            </p>
            <figure className="mt-8 tablet:mt-12">
              <StorePhoto
                className="w-full"
                src="/images/pcc/patterns.webp"
                alt={t("about.coversAlt")}
                width={1440}
                height={960}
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
        <div className={section}>
          <div className="lg:sticky lg:top-[var(--sticky-top)] lg:self-start">
            <p className={label}>{t("about.guide")}</p>
            <h2
              className="text-heading text-primary text-balance"
              id="guide-title"
            >
              {t("about.guideTitle")}
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted">
              {t("about.guideIntro")}
            </p>
          </div>
          <ol className="flex min-w-0 flex-col gap-6">
            {guide.map(({ title, copy, image, alt, color }, index) => (
              <li
                key={title}
                className={`grid grid-cols-1 overflow-clip rounded-panel sm:grid-cols-[44%_1fr] ${sticky} ${color}`}
              >
                <StorePhoto
                  src={image}
                  alt={t(alt)}
                  loading="lazy"
                  className="aspect-square w-full object-cover sm:h-full"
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

      <section className="py-[clamp(3rem,7vw,7rem)] bg-paper text-center">
        <div className="container">
          <h2 className="text-heading text-primary mx-auto max-w-[20ch] text-balance">
            {t("about.favorite")}
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button pill to={routes.product.index}>
              {t("common.viewCollection")}
            </Button>
            <Button pill variant="outline" to={routes.contact}>
              {t("common.contact")}
            </Button>
          </div>
        </div>
      </section>
    </article>
  );
}
