import { useState } from "react";
import { ArrowRight, ChevronDown, Package } from "lucide-react";
import { Link } from "react-router";
import api from "../api-backend/axios-instance";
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
  return (
    <>
      <header className="shop-container pb-[clamp(2rem,3vw,3rem)] pt-3 tablet:pt-5">
        <div className="mt-[clamp(2rem,4vw,3.5rem)]">
          <p className={labelStyle}>Hubungi kami</p>
          <h1 className="mt-4 text-balance text-[clamp(2.75rem,1.6rem+3vw,4.5rem)] font-light leading-[1.04] tracking-[-0.035em]">
            Ada yang ingin kamu tanyakan?
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-[1.0625rem] leading-relaxed text-muted">
            Bingung memilih cover raket atau mau cek pesanan? Kirim pesan di
            sini atau hubungi tim LunaLoop lewat WhatsApp.
          </p>
        </div>
      </header>

      <div className="shop-container grid items-start gap-[clamp(2.5rem,5vw,6rem)] pb-[clamp(3rem,6vw,6rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <ContactForm />
        <ContactChannels />
      </div>
      <Collection />
      <Questions />
    </>
  );
}

function ContactForm() {
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const order = values.get("order")?.trim();
    const body = values.get("message").trim();
    if (!body) {
      setFeedback("Tulis pesanmu sebelum mengirim.");
      form.elements.message.focus();
      return;
    }

    const message = order ? `Nomor pesanan: ${order}\n\n${body}` : body;
    if (message.length > 3000) {
      setFeedback(
        `Persingkat pesanmu sebanyak ${message.length - 3000} karakter.`,
      );
      form.elements.message.focus();
      return;
    }

    setSending(true);
    setFeedback("");
    try {
      await api.post("/contact", {
        name: values.get("name"),
        email: values.get("email"),
        message,
      });
      form.reset();
      setFeedback("Terima kasih! Pesanmu sudah terkirim ke tim LunaLoop.");
    } catch (error) {
      setFeedback(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      id="pesan"
      aria-labelledby="contact-title"
      onSubmit={submit}
      onChange={() => setFeedback("")}
      className="min-w-0 scroll-mt-[var(--store-header-height)] rounded-panel bg-surface p-[clamp(1.25rem,3vw,2.75rem)]"
    >
      <h2
        id="contact-title"
        className="text-[clamp(1.625rem,1.2rem+0.9vw,2rem)] leading-tight tracking-tight"
      >
        Kirim pesan
      </h2>
      <fieldset disabled={sending} className="mt-7 min-w-0">
        <FieldGroup className="sm:grid-cols-2">
          <TextInput
            label="Nama kamu"
            name="name"
            autoComplete="name"
            maxLength={100}
            required
            className={fieldStyle}
          />
          <TextInput
            label="Alamat email"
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
                Nomor pesanan{" "}
                <span className="font-normal text-muted">(opsional)</span>
              </>
            }
            name="order"
            placeholder="#a1b2c3d4"
            maxLength={50}
            className={fieldStyle}
          />
          <TextInput
            label="Pesan"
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
            {sending ? "Mengirim…" : "Kirim pesan"}
            <ArrowRight aria-hidden="true" size={18} />
          </button>
          <p role="status" className="text-[0.9375rem] text-muted">
            {feedback || "Kami akan membalas lewat email."}
          </p>
        </div>
      </fieldset>
    </form>
  );
}

function ContactChannels() {
  return (
    <aside aria-label="Cara lain menghubungi LunaLoop">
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
              <p className="mt-1 text-[0.9375rem] text-muted">{description}</p>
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
            <h2 className="text-[0.9375rem] font-semibold">Pengiriman</h2>
            <Link
              className="mt-1 inline-block text-[1.375rem] font-light tracking-tight hover:text-control-text hover:underline"
              to={routes.order.index}
            >
              Cek pesanan saya
            </Link>
            <p className="mt-1 text-[0.9375rem] text-muted">
              Masuk untuk melihat status pembayaran dan pengiriman.
            </p>
          </div>
        </li>
      </ul>
      <a
        href="#pertanyaan"
        className="group mt-6 flex items-center justify-between gap-4 rounded-panel bg-surface p-[clamp(1.5rem,3vw,2.75rem)]"
      >
        <span>
          <span className={labelStyle}>Butuh bantuan?</span>
          <span className="mt-2 block text-lg font-medium">
            Pertanyaan yang sering diajukan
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
  return (
    <section
      className={`bg-surface ${sectionSpace}`}
      aria-labelledby="collection-title"
    >
      <div className="shop-container grid gap-[clamp(2rem,4vw,4rem)] lg:grid-cols-[0.9fr_1.4fr]">
        <div>
          <img
            className="aspect-[4/3] w-full rounded-panel object-cover object-[50%_40%]"
            src="/images/DRLrcaFE1z3.webp"
            alt="Pemain padel memegang cover LunaLoop bermotif gelombang merah muda."
            loading="lazy"
          />
          <p className={`mt-7 ${labelStyle}`}>Koleksi LunaLoop</p>
          <h2
            id="collection-title"
            className="mt-3 text-2xl font-light tracking-tight"
          >
            Cover raket padel dan tenis
          </h2>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">
            Belum yakin cover mana yang pas? Kirim tipe raketmu lewat WhatsApp
            agar kami bisa membantu memilih ukuran dan lapisan.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 text-sm font-medium text-control-text">
            <Link
              className="inline-flex min-h-11 items-center gap-2 hover:underline"
              to={routes.product.index}
            >
              Lihat koleksi <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              className="inline-flex min-h-11 items-center gap-2 hover:underline"
              to={routes.about}
            >
              Tentang LunaLoop <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="relative aspect-[3/2] lg:aspect-auto">
          <img
            className="absolute inset-0 size-full rounded-panel object-cover object-[75%_50%]"
            src="/images/lunaloop-hero.webp"
            alt="Cover raket bergaris hijau dan merah muda bersandar di bangku lapangan."
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

const questions = [
  [
    "Berapa lama proses produksi cover?",
    `Produksi pesanan pre-order membutuhkan ${productionDays} hari kerja, dihitung mulai hari setelah pembayaran. Waktu pengiriman bergantung pada tujuan dan layanan yang kamu pilih.`,
  ],
  [
    "Di mana saya bisa melihat nomor pesanan?",
    "Masuk ke akunmu dan buka Pesanan saya. Pilih pesanan yang ingin kamu tanyakan, lalu tekan ikon salin di sebelah nomor pesanan.",
  ],
  [
    "Bagaimana cara melacak pengiriman?",
    "Buka Pesanan saya dan pilih Lacak pada pesanan yang sudah dikirim.",
  ],
  [
    "Apa bedanya cover thermal dan non-thermal?",
    "Cover thermal memiliki lapisan foil yang membantu menjaga suhu raket. Pilih non-thermal jika kamu ingin cover yang lebih ringan dan lentur.",
  ],
  [
    "Bagaimana cara merawat cover?",
    "Seka bagian yang kotor dengan kain lembap. Tunggu sampai cover benar-benar kering sebelum memasukkan raket kembali.",
  ],
];

function Questions() {
  return (
    <section
      id="pertanyaan"
      aria-labelledby="questions-title"
      className={`shop-container grid scroll-mt-[var(--store-header-height)] items-start gap-[clamp(2.5rem,6vw,7rem)] lg:grid-cols-[0.7fr_1.3fr] ${sectionSpace}`}
    >
      <div className="lg:sticky lg:top-[calc(var(--store-header-height)+2rem)]">
        <p className={labelStyle}>Pesanan dan perawatan</p>
        <h2
          id="questions-title"
          className="mt-4 text-balance text-[clamp(2rem,1.35rem+1.5vw,2.75rem)] leading-[1.08] tracking-tight"
        >
          Pertanyaan yang sering diajukan
        </h2>
        <p className="mt-5 text-[1.0625rem] text-muted">
          Masih ada pertanyaan?{" "}
          <a
            href="#pesan"
            className="text-control-text underline underline-offset-4"
          >
            Kirim pesan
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
              {question}
              <ChevronDown
                aria-hidden="true"
                size={18}
                className="shrink-0 group-open:rotate-180"
              />
            </summary>
            <p className="max-w-[68ch] pb-6 pr-6 leading-relaxed text-muted">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
