import { useState } from "react";
import { ArrowRight } from "lucide-react";
import api from "../api-backend/axios-instance";
import SocialLinks from "../components/layout/social-links";
import { Field, FieldGroup, FieldLabel } from "../components/ui/field";
import { TextInput } from "../components/ui/text-input";
import { Textarea } from "../components/ui/text-area";

const line =
  "rounded-none border-0 border-b border-control-line bg-transparent px-0 shadow-none";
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
    <section className="mx-auto max-w-[84rem] px-[var(--gutter)] py-12 lg:py-20">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div>
          <p className="mb-6 text-lg">Contact Us</p>
          <h1 className="max-w-5xl text-5xl font-semibold leading-[1.04] tracking-tight lg:text-7xl">
            Ada yang ingin kamu tanyakan?
            <br />
            Kami siap membantu.
          </h1>
        </div>
        <SocialLinks />
      </div>
      <form onSubmit={submit} className="mt-12 md:mt-20">
        <fieldset disabled={sending}>
          <FieldGroup className="gap-8 md:grid-cols-3">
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
                className={line}
              />
            ))}
            <Field className="md:col-span-3">
              <FieldLabel htmlFor="message">Pesan</FieldLabel>
              <Textarea
                id="message"
                name="message"
                required
                maxLength={3000}
                rows={3}
                className={line}
              />
            </Field>
          </FieldGroup>
          <button
            disabled={sending}
            className="mt-8 inline-flex min-h-14 items-center gap-3 rounded-full bg-[#a64050] px-7 font-semibold text-white hover:bg-[#883343] disabled:opacity-60"
          >
            {sending ? "Mengirim…" : "Leave us a Message"}{" "}
            <ArrowRight size={18} />
          </button>
        </fieldset>
        <p role="status" className="mt-3 text-sm">
          {feedback}
        </p>
      </form>
    </section>
  );
}
