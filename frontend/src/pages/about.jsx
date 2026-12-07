import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const court = "/images/942519c7-268a-49d7-9b1e-c55ca0e34123.png";
const cover =
  "/images/Generated Image Sept 09 2026 from Google AI Studio (1).png";
const stories = [
  {
    image: court,
    title: "Dimulai dari satu goresan",
    copy: "Raket kesayangan sering lecet justru saat dibawa pulang. Dari situ, kami mulai merancang cover untuk menemani perjalanan ke lapangan dan kembali ke rumah.",
  },
  {
    image: cover,
    title: "Motif yang terasa seperti kamu",
    copy: "Kami membayangkan cover pertama kami seperti bagian dari isi tas yang lain. Kamu memilihnya karena corak dan warnanya terasa akrab dengan gayamu.",
  },
  {
    image: "/images/bare-kind-ueZ5XSjcZ2g-unsplash.jpg",
    title: "Dari padel sampai tenis",
    copy: "Untuk kamu yang baru belajar servis atau sudah punya jadwal main tetap, merawat raket bisa dimulai dari kebiasaan kecil setelah setiap set.",
  },
];

export default function About() {
  const [active, setActive] = useState(0);
  const story = stories[active];
  return (
    <article className="mx-auto max-w-[90rem] px-[var(--gutter)] py-6 lg:pb-20">
      <section className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white md:p-10">
        <img
          src={story.image}
          alt=""
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 to-black/45" />
        <p className="text-sm">About Us</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold leading-none tracking-tight md:text-6xl">
          Gaya kamu, bahkan setelah set terakhir.
        </h1>
        <p className="mt-5 max-w-md leading-relaxed">
          Lunaloop membuat cover raket padel dan tenis untuk pemain yang ingin
          menjaga raket kesayangan sambil membawa gaya sendiri ke lapangan.
        </p>
        <div className="mb-3 mt-12 flex justify-end gap-2">
          {[
            [ArrowLeft, -1, "Cerita sebelumnya"],
            [ArrowRight, 1, "Cerita berikutnya"],
          ].map(([Icon, step, label]) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={() =>
                setActive((active + step + stories.length) % stories.length)
              }
              className="grid size-11 place-items-center rounded-full border border-white/60 hover:bg-white/20"
            >
              <Icon size={19} />
            </button>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
          <div
            aria-live="polite"
            className="flex items-center gap-4 rounded-2xl border border-white/40 bg-black/30 p-4 backdrop-blur-md"
          >
            <img
              src={story.image}
              alt=""
              className="hidden h-28 w-1/3 rounded-xl object-cover sm:block"
            />
            <div>
              <h2 className="font-semibold">{story.title}</h2>
              <p className="mt-2 text-sm leading-relaxed">{story.copy}</p>
            </div>
          </div>
          {[1, 2].map((step) => {
            const index = (active + step) % stories.length;
            return (
              <button
                type="button"
                key={step}
                aria-label={stories[index].title}
                onClick={() => setActive(index)}
                className="hidden rounded-2xl border border-white/40 bg-white/10 p-3 backdrop-blur-md md:block"
              >
                <img
                  className="h-28 w-full rounded-xl object-cover"
                  src={stories[index].image}
                  alt=""
                />
              </button>
            );
          })}
        </div>
      </section>
      <section className="my-12 grid items-start gap-8 lg:my-20 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="mb-5 max-w-sm text-3xl font-medium tracking-tight md:text-4xl">
            Satu raket, banyak cara merawatnya.
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              [
                "Thermal",
                "Cover padel dengan lapisan termal untuk kamu yang menginginkan insulasi tambahan.",
              ],
              [
                "Non-thermal",
                "Pilihan cover padel tanpa lapisan termal untuk rutinitas main sehari-hari.",
              ],
              [
                "Sehabis main",
                "Selesai set terakhir, masukkan raket ke cover agar permukaannya terlindung dari gesekan di dalam tas.",
              ],
              [
                "Gaya sendiri",
                "Pilih corak yang paling kamu suka. Kami ingin kamu melangkah ke lapangan dengan percaya diri.",
              ],
            ].map(([title, copy], i) => (
              <div
                key={title}
                className={
                  "rounded-2xl p-5 " +
                  (i === 1 ? "bg-[#73415a] text-white" : "bg-subtle")
                }
              >
                <h3 className="mb-3 text-xl font-medium">{title}</h3>
                <p className="text-sm leading-relaxed">{copy}</p>
              </div>
            ))}
          </div>
        </div>
        <figure>
          <img
            className="aspect-[4/3] w-full rounded-2xl bg-[#eaeaea] object-contain"
            src={cover}
            alt="Cover Lunaloop bermotif kotak-kotak dengan aksen bunga dan tali merah muda"
            loading="lazy"
          />
        </figure>
      </section>
    </article>
  );
}
