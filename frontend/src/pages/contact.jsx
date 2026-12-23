import { useState } from "react";
import SocialLinks from "../components/layout/social-links";
import api from "../api-backend/axios-instance";
import { Field, FieldGroup, FieldLabel } from "../components/ui/field";
import { TextInput } from "../components/ui/form-text-input";
import { Textarea } from "../components/ui/text-area";

const fieldStyle = "min-h-12 rounded-xl border-control-line bg-paper shadow-none";
export default function Contact() {
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setSending(true);
    setFeedback("");
    try {
      await api.post("/contact", values);
      form.reset();
      setFeedback("Terima kasih! Pesanmu sudah terkirim ke tim Lunaloop.");
    } catch (error) {
      setFeedback(error.message);
    } finally {
      setSending(false);
    }
  }
  return (
    <section className="shop-container shop-page grid items-start gap-6 tablet:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] tablet:gap-8">
      <div>
        <p className="text-sm font-semibold text-primary">Hubungi Kami</p>
        <h1 className="mt-1 max-w-lg text-3xl font-semibold leading-tight tracking-tight tablet:mt-4 tablet:text-5xl">
          Ada yang ingin kamu tanyakan? Kami siap membantu.
        </h1>
        <p className="mt-2 text-sm text-muted tablet:mt-4">
          Balasan setiap hari kerja pukul 09.00–18.00 WIB.
        </p>
        <SocialLinks className="mt-6" />
      </div>
      <form
        onSubmit={submit}
        className="rounded-panel border border-outline p-4 tablet:p-8"
      >
        <fieldset disabled={sending}>
          <FieldGroup className="gap-4 md:grid-cols-2">
            {[
              ["name", "Nama kamu", "text", "name", 100],
              ["email", "Alamat email", "email", "email", 254],
              ["phone", "Nomor telepon (opsional)", "tel", "tel", 40],
            ].map(([name, label, type, autoComplete, maxLength]) => (
              <TextInput
                key={name}
                label={label}
                name={name}
                type={type}
                autoComplete={autoComplete}
                maxLength={maxLength}
                required={name !== "phone"}
                className={fieldStyle}
              />
            ))}
            <Field className="md:col-span-2">
              <FieldLabel htmlFor="message">Pesan</FieldLabel>
              <Textarea
                id="message"
                name="message"
                required
                maxLength={3000}
                rows={4}
                className={fieldStyle}
              />
            </Field>
          </FieldGroup>
          <button
            disabled={sending}
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-7 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60 tablet:w-auto"
          >
            {sending ? "Mengirim…" : "Kirim pesan"}
          </button>
        </fieldset>
        {feedback && (
          <p role="status" className="mt-3 text-sm">
            {feedback}
          </p>
        )}
      </form>
    </section>
  );
}
