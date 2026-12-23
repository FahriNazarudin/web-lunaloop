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
    <article>
      <section className="shop-container shop-page grid items-center gap-4 tablet:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] tablet:gap-8 tablet:!pb-0">
        <div>
          <p className="text-sm font-semibold text-primary">Tentang LunaLoop</p>
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight tablet:text-5xl">
            Gaya kamu,{" "}
            <em className="hero-title-accent font-medium">
              bahkan setelah set terakhir.
            </em>
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted tablet:text-base">
            Kami merancang cover raket padel dan tenis yang memadukan
            perlindungan harian tangguh dengan motif penuh karakter.
          </p>
        </div>
        <img
          src={court}
          alt=""
          className="aspect-[4/3] w-full rounded-panel border border-outline bg-photo-surface object-cover"
        />
      </section>
      <section className="home-section border-y border-outline bg-tinted-surface">
        <div className="shop-container">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 tablet:mb-8">
            <h2 className="shop-heading">Cerita LunaLoop</h2>
            <div className="flex gap-1">
              {[
                [ArrowLeft, -1, "Cerita sebelumnya"],
                [ArrowRight, 1, "Cerita berikutnya"],
              ].map(([Icon, step, label]) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  onClick={() =>
                    setActive(
                      (index) =>
                        (index + step + stories.length) % stories.length,
                    )
                  }
                  className="shop-round grid place-items-center bg-paper"
                >
                  <Icon size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
          <div className="grid items-center gap-4 tablet:grid-cols-2 tablet:gap-8">
            <img
              src={story.image}
              alt=""
              className="aspect-[4/3] w-full rounded-panel border border-outline bg-photo-surface object-cover"
            />
            <div>
              <div aria-live="polite">
                <p className="text-xs font-medium text-primary">
                  Cerita {active + 1} dari {stories.length}
                </p>
                <h3 className="mt-1 text-xl font-semibold">{story.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {story.copy}
                </p>
              </div>
              <div className="mt-4 grid max-w-sm grid-cols-3 gap-2">
                {stories.map(({ title, image }, index) => (
                  <button
                    key={title}
                    type="button"
                    aria-label={title}
                    aria-pressed={active === index}
                    onClick={() => setActive(index)}
                    className="rounded-xl border border-outline p-1 aria-pressed:border-control-line"
                  >
                    <img
                      className="aspect-square w-full rounded-lg object-cover"
                      src={image}
                      alt=""
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="shop-container shop-page">
        <h2 className="shop-heading">
          <span className="tablet:hidden">Thermal vs Non-Thermal</span>
          <span className="hidden tablet:inline">
            Pilih lapisan &amp; rawat dengan mudah
          </span>
        </h2>
        <p className="mt-2 hidden max-w-lg text-sm text-muted tablet:block">
          Setiap motif hadir dalam dua pilihan konstruksi bagian dalam,
          disesuaikan dengan ritme bermain dan perjalananmu.
        </p>
        <div className="mt-4 grid gap-4 tablet:mt-8 tablet:grid-cols-2 tablet:gap-6">
          {[
            [
              "Thermal",
              "Lapisan insulasi foil untuk menjaga kestabilan suhu frame dan senar saat di lapangan terbuka.",
            ],
            [
              "Non-Thermal",
              "Ringan dan fleksibel dengan lapisan lembut anti-gores untuk mobilitas harian.",
            ],
          ].map(([title, copy]) => (
            <article
              key={title}
              className="rounded-panel border border-outline p-4 tablet:p-8"
            >
              <img
                className="aspect-[8/5] w-full rounded-xl bg-photo-surface object-cover"
                src={cover}
                alt=""
                loading="lazy"
              />
              <h3 className="mt-4 text-lg font-semibold">Varian {title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{copy}</p>
            </article>
          ))}
        </div>
        <div className="mt-4 rounded-panel border border-outline bg-tinted-surface p-4 tablet:mt-8 tablet:p-6">
          <h3 className="font-semibold">Cara merawat cover</h3>
          <p className="mt-1 text-sm text-muted">
            Bersihkan dengan kain lembap dan keringkan sebelum menyimpan raket.
          </p>
        </div>
      </section>
    </article>
  );
}
