import StorePhoto from "../components/common/store-photo";
import { useTranslation } from "react-i18next";
import { translateMessage } from "@/config/messages";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { resetContact, sendContact } from "@/store/actions";
import { selectContact } from "@/store/contact/selector";
import { ArrowRight, ChevronDown, Package } from "lucide-react";
import { Link } from "react-router";
import { contactLinks } from "../components/layout/social-links";
import { FieldGroup } from "../components/ui/field";
import { TextInput } from "../components/ui/form-text-input";
import { routes } from "../utils/routes";
import { productionDays } from "./orders/preorder";

const fieldStyle = "min-h-12 rounded-xl bg-paper shadow-none";
const labelStyle =
  "text-xs font-semibold uppercase tracking-[0.12em] text-primary";
const sectionSpace = "py-[clamp(3rem,6vw,6rem)]";

export default function Contact() {
  const { t } = useTranslation();
  return (
    <>
      <header className="container pb-[clamp(2rem,3vw,3rem)] pt-3 tablet:pt-5">
        <div className="mt-[clamp(2rem,4vw,3.5rem)]">
          <p className={labelStyle}>{t("common.contact")}</p>
          <h1 className="mt-4 text-balance text-[clamp(2.75rem,1.6rem+3vw,4.5rem)] font-light leading-[1.04] tracking-[-0.035em]">
            {t("contact.title")}
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-[1.0625rem] leading-relaxed text-muted">
            {t("contact.intro")}
          </p>
        </div>
      </header>

      <div className="container grid items-start gap-[clamp(2.5rem,5vw,6rem)] pb-[clamp(3rem,6vw,6rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <ContactForm />
        <ContactChannels />
      </div>
      <Collection />
      <Questions />
    </>
  );
}

function ContactForm() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { saving: sending, isSuccess, error } = useSelector(selectContact);
  const [feedback, setFeedback] = useState(null);

  useEffect(
    () => () => {
      dispatch(resetContact());
    },
    [dispatch],
  );

  function clearFeedback() {
    setFeedback(null);
    if (isSuccess || error) dispatch(resetContact());
  }

  function submit(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const order = values.get("order")?.trim();
    const body = values.get("message").trim();
    if (!body) {
      setFeedback({ key: "contact.required" });
      form.elements.message.focus();
      return;
    }

    const message = order ? `Nomor pesanan: ${order}\n\n${body}` : body;
    if (message.length > 3000) {
      setFeedback({ key: "contact.shorten", count: message.length - 3000 });
      form.elements.message.focus();
      return;
    }

    setFeedback(null);
    dispatch(
      sendContact({
        data: { name: values.get("name"), email: values.get("email"), message },
        onSuccess: () => form.reset(),
      }),
    );
  }

  return (
    <form
      id="pesan"
      aria-labelledby="contact-title"
      onSubmit={submit}
      onChange={clearFeedback}
      className="min-w-0 scroll-mt-header rounded-panel bg-surface p-[clamp(1.25rem,3vw,2.75rem)]"
    >
      <h2
        id="contact-title"
        className="text-[clamp(1.625rem,1.2rem+0.9vw,2rem)] leading-tight tracking-tight"
      >
        {t("contact.send")}
      </h2>
      <fieldset disabled={sending} className="mt-7 min-w-0">
        <FieldGroup className="sm:grid-cols-2">
          <TextInput
            label={t("contact.name")}
            name="name"
            autoComplete="name"
            maxLength={100}
            required
            className={fieldStyle}
          />
          <TextInput
            label={t("auth.email")}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            className={fieldStyle}
          />
        </FieldGroup>
        <FieldGroup className="mt-4">
          <TextInput
            label={
              <>
                {t("contact.order")}{" "}
                <span className="font-normal text-muted">
                  {t("common.optional")}
                </span>
              </>
            }
            name="order"
            placeholder="#a1b2c3d4"
            maxLength={50}
            className={fieldStyle}
          />
          <TextInput
            label={t("contact.message")}
            name="message"
            multiline
            required
            maxLength={3000}
            rows={5}
            className={fieldStyle}
          />
        </FieldGroup>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-control-text px-7 text-[0.9375rem] font-medium text-paper hover:bg-ink disabled:opacity-60"
          >
            {sending ? t("contact.sending") : t("contact.send")}
            <ArrowRight aria-hidden="true" size={18} />
          </button>
          <p role="status" className="text-[0.9375rem] text-muted">
            {error
              ? translateMessage(t, error)
              : isSuccess
                ? t("contact.sent")
                : t(feedback?.key ?? "contact.reply", {
                    count: feedback?.count,
                  })}
          </p>
        </div>
      </fieldset>
    </form>
  );
}

function ContactChannels() {
  const { t } = useTranslation();
  return (
    <aside aria-label={t("contact.channels")}>
      <ul className="divide-y divide-outline border-b border-outline">
        {contactLinks.map(({ label, url, Icon, handle, description }) => (
          <li key={url} className="flex gap-4 py-[1.375rem] first:pt-0">
            <Icon aria-hidden="true" className="size-6 shrink-0 text-primary" />
            <div>
              <h2 className="text-[0.9375rem] font-semibold">{label}</h2>
              <a
                className="mt-1 inline-block text-[1.375rem] font-light tracking-tight hover:text-control-text hover:underline"
                href={url}
                aria-label={`${label} ${handle}`}
              >
                {handle}
              </a>
              <p className="mt-1 text-[0.9375rem] text-muted">
                {t(description)}
              </p>
            </div>
          </li>
        ))}
        <li className="flex gap-4 py-[1.375rem]">
          <Package
            aria-hidden="true"
            className="size-6 shrink-0 text-primary"
            strokeWidth={1.5}
          />
          <div>
            <h2 className="text-[0.9375rem] font-semibold">
              {t("common.shipping")}
            </h2>
            <Link
              className="mt-1 inline-block text-[1.375rem] font-light tracking-tight hover:text-control-text hover:underline"
              to={routes.order.index}
            >
              {t("contact.checkOrder")}
            </Link>
            <p className="mt-1 text-[0.9375rem] text-muted">
              {t("contact.orderHint")}
            </p>
          </div>
        </li>
      </ul>
      <a
        href="#pertanyaan"
        className="group mt-6 flex items-center justify-between gap-4 rounded-panel bg-surface p-[clamp(1.5rem,3vw,2.75rem)]"
      >
        <span>
          <span className={labelStyle}>{t("contact.help")}</span>
          <span className="mt-2 block text-lg font-medium">
            {t("contact.faq")}
          </span>
        </span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-outline group-hover:bg-primary">
          <ArrowRight size={18} aria-hidden="true" />
        </span>
      </a>
    </aside>
  );
}

function Collection() {
  const { t } = useTranslation();
  return (
    <section
      className={`bg-surface ${sectionSpace}`}
      aria-labelledby="collection-title"
    >
      <div className="container grid gap-[clamp(2rem,4vw,4rem)] lg:grid-cols-[0.9fr_1.4fr]">
        <div>
          <StorePhoto
            className="w-full rounded-panel"
            src="/images/pcc/cafe.webp"
            width={1280}
            height={960}
            alt={t("contact.cafeAlt")}
            loading="lazy"
          />
          <p className={`mt-7 ${labelStyle}`}>{t("contact.collection")}</p>
          <h2
            id="collection-title"
            className="mt-3 text-2xl font-light tracking-tight"
          >
            {t("contact.covers")}
          </h2>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">
            {t("contact.choose")}
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 text-sm font-medium text-control-text">
            <Link
              className="inline-flex min-h-11 items-center gap-2 hover:underline"
              to={routes.product.index}
            >
              {t("common.viewCollection")}{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              className="inline-flex min-h-11 items-center gap-2 hover:underline"
              to={routes.about}
            >
              {t("common.about")} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="relative aspect-[3/2] lg:aspect-auto">
          <StorePhoto
            className="absolute inset-0 size-full rounded-panel object-cover object-[center_35%]"
            src="/images/pcc/bench.webp"
            alt={t("contact.coverAlt")}
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

const questions = [
  ["contact.productionQuestion", "contact.productionAnswer"],
  ["contact.numberQuestion", "contact.numberAnswer"],
  ["contact.trackingQuestion", "contact.trackingAnswer"],
  ["contact.liningQuestion", "contact.liningAnswer"],
  ["contact.careQuestion", "contact.careAnswer"],
];

function Questions() {
  const { t } = useTranslation();
  return (
    <section
      id="pertanyaan"
      aria-labelledby="questions-title"
      className={`container grid scroll-mt-header items-start gap-[clamp(2.5rem,6vw,7rem)] lg:grid-cols-[0.7fr_1.3fr] ${sectionSpace}`}
    >
      <div className="lg:sticky lg:top-[calc(var(--store-header-height)+2rem)]">
        <p className={labelStyle}>{t("contact.faqLabel")}</p>
        <h2
          id="questions-title"
          className="mt-4 text-balance text-[clamp(2rem,1.35rem+1.5vw,2.75rem)] leading-[1.08] tracking-tight"
        >
          {t("contact.faq")}
        </h2>
        <p className="mt-5 text-[1.0625rem] text-muted">
          {t("contact.more")}{" "}
          <a
            href="#pesan"
            className="text-control-text underline underline-offset-4"
          >
            {t("contact.send")}
          </a>
        </p>
      </div>
      <div className="divide-y divide-outline border-y border-outline">
        {questions.map(([question, answer], index) => (
          <details
            key={question}
            name="contact-faq"
            open={index === 0}
            className="group"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium [&::-webkit-details-marker]:hidden">
              {t(question)}
              <ChevronDown
                aria-hidden="true"
                size={18}
                className="shrink-0 group-open:rotate-180"
              />
            </summary>
            <p className="max-w-[68ch] pb-6 pr-6 leading-relaxed text-muted">
              {t(answer, { days: productionDays })}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
